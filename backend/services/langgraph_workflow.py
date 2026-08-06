"""
langgraph_workflow.py — LangGraph Orchestration Workflow for DocGen AI.

Manages AI execution graph:
  Start -> Intent Detection -> Route Request ->
    - Documentation -> Retrieve Context -> Generate Doc -> Merge Output -> Markdown
    - Chat -> Retrieve Context -> Gemini -> Answer
    - Repo Summary -> Retrieve Context -> Generate Overview -> Summary
"""

from typing import Dict, Any, List, Optional, TypedDict
from services.ai_rag import AIRagEngine

HAS_LANGGRAPH = False
try:
    from langgraph.graph import StateGraph, END
    HAS_LANGGRAPH = True
except ImportError:
    pass


class WorkflowState(TypedDict):
    request_type: str        # 'doc' | 'chat' | 'summary'
    section_id: Optional[str]
    query: Optional[str]
    repo_info: Dict[str, Any]
    retrieved_chunks: List[Dict[str, Any]]
    generated_content: Optional[str]
    citations: List[Dict[str, Any]]
    final_output: Dict[str, Any]


class LangGraphRAGWorkflow:
    """
    LangGraph Workflow Orchestrator for DocGen AI Platform.
    Routes requests between Documentation Generation, Chat Query, and Repository Overview.
    """

    def __init__(self, rag_engine: AIRagEngine):
        self.rag_engine = rag_engine
        self.graph = self._build_graph() if HAS_LANGGRAPH else None

    def _build_graph(self):
        """Construct the LangGraph StateGraph."""
        workflow = StateGraph(WorkflowState)

        # Define nodes
        workflow.add_node("intent_detection", self._intent_detection_node)
        workflow.add_node("retrieve_context", self._retrieve_context_node)
        workflow.add_node("generate_documentation", self._generate_doc_node)
        workflow.add_node("generate_chat_answer", self._generate_chat_node)
        workflow.add_node("generate_summary", self._generate_summary_node)
        workflow.add_node("merge_output", self._merge_output_node)

        # Set entry point
        workflow.set_entry_point("intent_detection")

        # Conditional routing from intent detection -> retrieve_context
        workflow.add_edge("intent_detection", "retrieve_context")

        # Conditional routing from retrieve_context -> specific generator
        workflow.add_conditional_edges(
            "retrieve_context",
            self._route_intent,
            {
                "doc": "generate_documentation",
                "chat": "generate_chat_answer",
                "summary": "generate_summary"
            }
        )

        # All generators flow into merge_output -> END
        workflow.add_edge("generate_documentation", "merge_output")
        workflow.add_edge("generate_chat_answer", "merge_output")
        workflow.add_edge("generate_summary", "merge_output")
        workflow.add_edge("merge_output", END)

        return workflow.compile()

    # ─────────────────────────────────────────────────────────────────────────
    # Node Implementations
    # ─────────────────────────────────────────────────────────────────────────

    def _intent_detection_node(self, state: WorkflowState) -> WorkflowState:
        """Node 1: Detect intent from incoming request."""
        query = state.get("query", "")
        section_id = state.get("section_id")

        if section_id:
            state["request_type"] = "doc"
        elif any(k in query.lower() for k in ["summary", "overview", "explain repo", "describe project"]):
            state["request_type"] = "summary"
        else:
            state["request_type"] = "chat"

        return state

    def _retrieve_context_node(self, state: WorkflowState) -> WorkflowState:
        """Node 2: Retrieve Top 5-10 relevant code chunks from Qdrant."""
        req_type = state.get("request_type", "chat")
        search_query = state.get("query") or state.get("section_id", "overview")

        chunks = self.rag_engine.vector_store.search(search_query, top_k=6)
        state["retrieved_chunks"] = chunks
        return state

    def _route_intent(self, state: WorkflowState) -> str:
        """Router conditional edge function."""
        return state.get("request_type", "chat")

    def _generate_doc_node(self, state: WorkflowState) -> WorkflowState:
        """Node 3A: Generate documentation section."""
        sec_id = state.get("section_id", "overview")
        repo_info = state.get("repo_info", {})
        doc = self.rag_engine.generate_section_doc(sec_id, repo_info)
        state["generated_content"] = doc
        return state

    def _generate_chat_node(self, state: WorkflowState) -> WorkflowState:
        """Node 3B: Generate repository chat answer."""
        query = state.get("query", "")
        repo_info = state.get("repo_info", {})
        res = self.rag_engine.answer_chat_query(query, repo_info)
        state["generated_content"] = res["answer"]
        state["citations"] = res.get("citations", [])
        return state

    def _generate_summary_node(self, state: WorkflowState) -> WorkflowState:
        """Node 3C: Generate overall repository summary."""
        repo_info = state.get("repo_info", {})
        doc = self.rag_engine.generate_section_doc("overview", repo_info)
        state["generated_content"] = doc
        return state

    def _merge_output_node(self, state: WorkflowState) -> WorkflowState:
        """Node 4: Merge final output payload."""
        state["final_output"] = {
            "request_type": state.get("request_type"),
            "content": state.get("generated_content"),
            "citations": state.get("citations", []),
            "retrieved_chunks_count": len(state.get("retrieved_chunks", [])),
        }
        return state

    # ─────────────────────────────────────────────────────────────────────────
    # Public Execution Entry Point
    # ─────────────────────────────────────────────────────────────────────────

    def run_workflow(
        self,
        request_type: str = "chat",
        section_id: Optional[str] = None,
        query: Optional[str] = None,
        repo_info: Dict[str, Any] = None
    ) -> Dict[str, Any]:
        """Execute the LangGraph workflow with fallback if LangGraph is uninstalled."""
        repo_info = repo_info or {}
        initial_state: WorkflowState = {
            "request_type": request_type,
            "section_id": section_id,
            "query": query,
            "repo_info": repo_info,
            "retrieved_chunks": [],
            "generated_content": None,
            "citations": [],
            "final_output": {}
        }

        if self.graph:
            try:
                final_state = self.graph.invoke(initial_state)
                return final_state["final_output"]
            except Exception as e:
                print(f"[LangGraph] Workflow execution fallback due to: {e}")

        # Standard Sequential Fallback Execution
        state = self._intent_detection_node(initial_state)
        state = self._retrieve_context_node(state)
        route = self._route_intent(state)

        if route == "doc":
            state = self._generate_doc_node(state)
        elif route == "summary":
            state = self._generate_summary_node(state)
        else:
            state = self._generate_chat_node(state)

        state = self._merge_output_node(state)
        return state["final_output"]
