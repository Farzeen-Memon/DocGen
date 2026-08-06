"""
embeddings.py — Embedding service using BAAI/bge-small-en-v1.5.

Falls back to a deterministic 384-dim hash vector when the model is unavailable.
Uses LangChain's HuggingFaceEmbeddings wrapper.
"""

import os
import math
import re
import hashlib
from typing import List, Optional
from config import settings

# ── LangChain Embeddings ──────────────────────────────────────────────────────
HAS_SENTENCE_TRANSFORMERS = False
_embedding_model = None

def _load_embedding_model():
    global _embedding_model, HAS_SENTENCE_TRANSFORMERS
    if _embedding_model is not None:
        return _embedding_model

    try:
        from langchain_community.embeddings import HuggingFaceEmbeddings
        model_kwargs  = {'device': settings.EMBEDDING_DEVICE}
        encode_kwargs = {'normalize_embeddings': True, 'batch_size': 32}

        _embedding_model = HuggingFaceEmbeddings(
            model_name=settings.EMBEDDING_MODEL,
            model_kwargs=model_kwargs,
            encode_kwargs=encode_kwargs,
        )
        HAS_SENTENCE_TRANSFORMERS = True
        print(f"[Embeddings] ✅ Loaded {settings.EMBEDDING_MODEL} on {settings.EMBEDDING_DEVICE}")
    except Exception as e:
        print(f"[Embeddings] ⚠️ sentence-transformers unavailable ({e}), using hash fallback")
        _embedding_model = None

    return _embedding_model


class EmbeddingService:
    """
    Wraps BAAI/bge-small-en-v1.5 via sentence-transformers.
    Falls back to deterministic 384-dim hash vectors if model not available.
    """

    VECTOR_DIM = 384

    def __init__(self):
        self._model = _load_embedding_model()

    @property
    def model(self):
        return self._model

    @property
    def is_real(self) -> bool:
        return self._model is not None

    def embed_text(self, text: str) -> List[float]:
        """Embed a single text string → 384-dim float vector."""
        if self._model:
            try:
                return self._model.embed_query(text)
            except Exception as e:
                print(f"[Embeddings] embed_text error: {e}")
        return self._hash_vector(text)

    def embed_batch(self, texts: List[str]) -> List[List[float]]:
        """Embed a batch of texts → list of 384-dim float vectors."""
        if self._model:
            try:
                return self._model.embed_documents(texts)
            except Exception as e:
                print(f"[Embeddings] embed_batch error: {e}")
        return [self._hash_vector(t) for t in texts]

    def _hash_vector(self, text: str) -> List[float]:
        """
        Deterministic 384-dimensional fallback vector.
        Uses MD5-seeded word hashing for reproducibility.
        """
        vec = [0.0] * self.VECTOR_DIM
        words = re.findall(r'\w+', text.lower())
        for idx, word in enumerate(words[:512]):
            # Use MD5 for a more stable hash than Python's built-in hash()
            h = int(hashlib.md5(word.encode()).hexdigest(), 16) % self.VECTOR_DIM
            vec[h] += 1.0 / (math.log(idx + 2) + 1)
        norm = math.sqrt(sum(v * v for v in vec)) or 1.0
        return [v / norm for v in vec]


# Singleton instance — loaded once per process
_service_instance: Optional[EmbeddingService] = None

def get_embedding_service() -> EmbeddingService:
    global _service_instance
    if _service_instance is None:
        _service_instance = EmbeddingService()
    return _service_instance
