from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Dict, Any, Optional

from routers.repo import active_repo_data, create_sample_demo_repo

router = APIRouter(prefix="/docgen", tags=["Documentation Generation"])

class DocSectionRequest(BaseModel):
    section_id: str

SECTIONS_METADATA = [
    {"id": "overview", "title": "Project Overview", "icon": "LayoutDashboard"},
    {"id": "readme", "title": "README.md", "icon": "FileText"},
    {"id": "structure", "title": "Folder & File Explanations", "icon": "FolderTree"},
    {"id": "modules", "title": "Module Descriptions", "icon": "Box"},
    {"id": "functions", "title": "Function & Class API Reference", "icon": "Code2"},
    {"id": "api", "title": "API Documentation", "icon": "Webhook"},
    {"id": "setup", "title": "Setup & Installation Guide", "icon": "Terminal"},
    {"id": "architecture", "title": "Architecture Overview", "icon": "Cpu"}
]

@router.get("/sections")
async def get_doc_sections():
    return {"sections": SECTIONS_METADATA}

@router.post("/generate")
async def generate_doc_section(payload: DocSectionRequest):
    if not active_repo_data["is_loaded"]:
        create_sample_demo_repo("DocGen AI Core Repository")

    workflow = active_repo_data.get("workflow")
    rag_engine = active_repo_data.get("rag_engine")
    repo_info = active_repo_data.get("repo_info", {})

    if not rag_engine:
        raise HTTPException(status_code=500, detail="AI RAG engine is not initialized.")

    if workflow:
        res = workflow.run_workflow(
            request_type="doc",
            section_id=payload.section_id,
            repo_info=repo_info
        )
        doc_markdown = res.get("content", "")
    else:
        doc_markdown = rag_engine.generate_section_doc(payload.section_id, repo_info)
    
    return {
        "section_id": payload.section_id,
        "markdown": doc_markdown,
        "repo_name": active_repo_data.get("repo_name")
    }

@router.post("/generate-all")
async def generate_all_doc_sections():
    if not active_repo_data["is_loaded"]:
        create_sample_demo_repo("DocGen AI Core Repository")

    rag_engine = active_repo_data.get("rag_engine")
    repo_info = active_repo_data.get("repo_info", {})

    if not rag_engine:
        raise HTTPException(status_code=500, detail="AI RAG engine is not initialized.")

    results = {}
    for sec in SECTIONS_METADATA:
        sec_id = sec["id"]
        results[sec_id] = rag_engine.generate_section_doc(sec_id, repo_info)

    return {
        "repo_name": active_repo_data.get("repo_name"),
        "sections": results
    }
