"""
repo_processor.py — Repository Processing Pipeline with Real-time Progress Tracking.

Executes Step 1-5 of the Code RAG Pipeline:
  1. Repository Download / Extraction
  2. Language Detection & File Scanning
  3. Tree-sitter AST Parsing & Symbol Extraction
  4. Semantic Code Chunking with full Metadata
  5. Vector Embedding & Qdrant Database Indexing
"""

import os
import shutil
import tempfile
import zipfile
import requests
from typing import Dict, Any, Callable, Optional
from config import settings
from services.code_parser import CodeParser
from services.vector_store import VectorStore
from services.ai_rag import AIRagEngine
from services.langgraph_workflow import LangGraphRAGWorkflow

# Optional Git import
HAS_GIT = False
try:
    import git
    HAS_GIT = True
except ImportError:
    pass


class RepoProcessor:
    """
    Coordinates end-to-end repository processing pipeline with progress callbacks.
    """

    @staticmethod
    def process_directory(
        repo_path: str,
        repo_name: str,
        progress_cb: Optional[Callable[[str, int], None]] = None
    ) -> Dict[str, Any]:
        """
        Processes a local repository directory through all 5 RAG pipeline stages.
        """
        def update_progress(step: str, pct: int):
            if progress_cb:
                progress_cb(step, pct)

        # Stage 1: File Scanning & Language Detection
        update_progress("Scanning repository files & detecting languages...", 15)
        parser = CodeParser(repo_path, repo_name=repo_name)

        # Stage 2: Tree-sitter AST Parsing
        update_progress("Parsing source files using Tree-sitter AST...", 35)
        repo_info = parser.parse_repository()

        # Stage 3: Semantic Chunking
        update_progress(f"Performing semantic chunking ({len(repo_info['chunks'])} chunks)...", 60)

        # Stage 4: Embedding Generation & Qdrant Indexing
        update_progress("Generating BAAI embeddings & indexing into Qdrant...", 80)
        vector_store = VectorStore(collection_name=settings.QDRANT_COLLECTION)
        vector_store.index_repository(repo_info["chunks"], repo_name=repo_name)

        # Stage 5: Initialize RAG Engine & LangGraph Workflow
        update_progress("Initializing LangGraph RAG Workflow engine...", 95)
        rag_engine = AIRagEngine(vector_store)
        workflow = LangGraphRAGWorkflow(rag_engine)

        update_progress("Repository processing complete!", 100)

        return {
            "status": "success",
            "repo_name": repo_name,
            "repo_path": repo_path,
            "files_count": repo_info["files_count"],
            "total_loc": repo_info["total_loc"],
            "ast_symbols_count": len(repo_info["ast_nodes"]),
            "chunks_count": len(repo_info["chunks"]),
            "languages": repo_info["language_distribution"],
            "folder_structure": repo_info.get("folder_structure", {}),
            "repo_info": repo_info,
            "vector_store": vector_store,
            "rag_engine": rag_engine,
            "workflow": workflow,
        }

    @staticmethod
    def process_github_repo(
        repo_url: str,
        progress_cb: Optional[Callable[[str, int], None]] = None
    ) -> Dict[str, Any]:
        """Clones or downloads a GitHub repository and processes it."""
        clean_url = repo_url.strip().rstrip("/").removesuffix(".git")
        repo_name = clean_url.split("/")[-1] or "github-repo"

        extract_dir = tempfile.mkdtemp(dir=settings.UPLOAD_DIR)

        if progress_cb:
            progress_cb(f"Fetching repository from GitHub ({repo_name})...", 5)

        # Try git clone first if gitpython available
        if HAS_GIT:
            try:
                git.Repo.clone_from(clean_url, extract_dir, depth=1)
                return RepoProcessor.process_directory(extract_dir, repo_name, progress_cb)
            except Exception as e:
                print(f"[RepoProcessor] git clone failed ({e}), falling back to zip download...")

        # Fallback to downloading archive zip
        zip_url = f"{clean_url}/archive/refs/heads/main.zip"
        r = requests.get(zip_url, timeout=15)
        if r.status_code != 200:
            zip_url = f"{clean_url}/archive/refs/heads/master.zip"
            r = requests.get(zip_url, timeout=15)

        if r.status_code == 200:
            zip_path = os.path.join(extract_dir, "repo.zip")
            with open(zip_path, "wb") as f:
                f.write(r.content)
            with zipfile.ZipFile(zip_path, "r") as zip_ref:
                zip_ref.extractall(extract_dir)
            return RepoProcessor.process_directory(extract_dir, repo_name, progress_cb)

        raise RuntimeError(f"Could not download GitHub repository from {repo_url}")
