import os
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional

class Settings(BaseSettings):
    # ── Application ───────────────────────────────────────────────────────────
    PROJECT_NAME: str = "DocGen AI Backend"
    VERSION: str = "2.0.0"
    API_V1_STR: str = "/api"

    # ── LLM Keys ─────────────────────────────────────────────────────────────
    GEMINI_API_KEY: Optional[str] = None
    GROQ_API_KEY: Optional[str] = None

    # ── Qdrant Vector Database ────────────────────────────────────────────────
    QDRANT_HOST: str = "localhost"
    QDRANT_PORT: int = 6333
    QDRANT_API_KEY: Optional[str] = None
    QDRANT_CLOUD_URL: Optional[str] = None   # e.g. https://xxx.qdrant.io
    QDRANT_COLLECTION: str = "docgen_repo"

    # ── Supabase ──────────────────────────────────────────────────────────────
    SUPABASE_URL: Optional[str] = None
    SUPABASE_ANON_KEY: Optional[str] = None

    # ── GitHub ────────────────────────────────────────────────────────────────
    GITHUB_TOKEN: Optional[str] = None

    # ── Embedding Model ───────────────────────────────────────────────────────
    EMBEDDING_MODEL: str = "BAAI/bge-small-en-v1.5"
    EMBEDDING_DEVICE: str = "cpu"            # cpu | cuda | mps

    # ── RAG Chunking ──────────────────────────────────────────────────────────
    CHUNK_SIZE: int = 512
    CHUNK_OVERLAP: int = 64
    RAG_TOP_K: int = 8

    # ── Storage ───────────────────────────────────────────────────────────────
    UPLOAD_DIR: str = os.path.join(os.path.dirname(__file__), "storage", "uploads")
    PROCESSED_DIR: str = os.path.join(os.path.dirname(__file__), "storage", "processed")
    EMBEDDINGS_CACHE_DIR: str = os.path.join(os.path.dirname(__file__), "storage", "embeddings_cache")

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

settings = Settings()

# Ensure all directories exist
for d in [settings.UPLOAD_DIR, settings.PROCESSED_DIR, settings.EMBEDDINGS_CACHE_DIR]:
    os.makedirs(d, exist_ok=True)
