from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Dict, Any, List

from routers.repo import active_repo_data, create_sample_demo_repo

router = APIRouter(prefix="/chat", tags=["Repository AI Chat"])

class ChatQueryRequest(BaseModel):
    query: str

@router.post("/query")
async def chat_query(payload: ChatQueryRequest):
    query = payload.query.strip()
    if not query:
        raise HTTPException(status_code=400, detail="Query cannot be empty.")

    if not active_repo_data["is_loaded"]:
        create_sample_demo_repo("DocGen AI Core Repository")

    workflow = active_repo_data.get("workflow")
    rag_engine = active_repo_data.get("rag_engine")
    repo_info = active_repo_data.get("repo_info", {})

    if not rag_engine:
        raise HTTPException(status_code=500, detail="AI RAG engine is not initialized.")

    if workflow:
        res = workflow.run_workflow(
            request_type="chat",
            query=query,
            repo_info=repo_info
        )
        return {
            "answer": res.get("content", ""),
            "citations": res.get("citations", []),
            "rag_grounded": True
        }
    else:
        result = rag_engine.answer_chat_query(query, repo_info)
        return result

@router.get("/suggestions")
async def get_chat_suggestions():
    return {
        "suggestions": [
            "What does this project do?",
            "Explain the authentication flow.",
            "Where is JWT implemented?",
            "How does vector indexing work?",
            "Which files handle REST endpoints?",
            "How do I run and test this project locally?"
        ]
    }
