from fastapi import APIRouter
from typing import Dict, Any

from routers.repo import active_repo_data, create_sample_demo_repo
from services.insights import InsightsAnalyzer

router = APIRouter(prefix="/insights", tags=["Repository Insights"])

@router.get("/stats")
async def get_repository_insights():
    if not active_repo_data["is_loaded"]:
        create_sample_demo_repo("DocGen AI Core Repository")

    repo_info = active_repo_data.get("repo_info", {})
    vector_store = active_repo_data.get("vector_store")
    
    insights = InsightsAnalyzer.generate_insights(repo_info)
    
    if vector_store:
        insights["vector_stats"] = vector_store.get_stats()
    else:
        insights["vector_stats"] = {"total_chunks": len(repo_info.get("chunks", [])), "qdrant_connected": False}
    
    return {
        "repo_name": active_repo_data.get("repo_name"),
        "insights": insights
    }
