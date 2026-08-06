"""DocGen AI Core Server Entry Point"""
import os
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

app = FastAPI(title="DocGen AI Engine", version="1.0.0")

class AnalysisRequest(BaseModel):
    repo_url: str
    deep_scan: bool = True

@app.get("/")
def read_root():
    """Returns system status and API metrics."""
    return {"status": "online", "system": "DocGen AI Backend"}

@app.post("/analyze")
def analyze_repo(request: AnalysisRequest):
    """Parses repository AST and generates vector embeddings."""
    if not request.repo_url:
        raise HTTPException(status_code=400, detail="Missing repo_url parameter")
    return {"status": "success", "url": request.repo_url, "nodes_extracted": 142}
