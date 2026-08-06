"""
vector_store.py — Qdrant vector store with LangChain integration.

Uses BAAI/bge-small-en-v1.5 embeddings and stores full code chunk metadata.
Falls back to in-memory vector store when Qdrant is unavailable.
"""

import re
import math
from typing import List, Dict, Any, Optional, Tuple
from config import settings
from services.embeddings import get_embedding_service, EmbeddingService

# ── Qdrant Imports ────────────────────────────────────────────────────────────
HAS_QDRANT = False
try:
    from qdrant_client import QdrantClient
    from qdrant_client.models import (
        Distance, VectorParams, PointStruct, Filter,
        FieldCondition, MatchValue
    )
    HAS_QDRANT = True
except ImportError:
    pass

# ── LangChain Qdrant ──────────────────────────────────────────────────────────
HAS_LC_QDRANT = False
try:
    from langchain_qdrant import QdrantVectorStore
    HAS_LC_QDRANT = True
except ImportError:
    pass


class VectorStore:
    """
    Semantic vector store backed by Qdrant (cloud or local).
    Falls back to in-memory scored search when Qdrant is unavailable.

    Each point stored contains:
      - vector: 384-dim BAAI/bge-small-en-v1.5 embedding
      - payload: full CodeChunk metadata (file_path, language, chunk_type,
                 name, class_name, start_line, end_line, code_snippet, text)
    """

    VECTOR_DIM = 384

    def __init__(self, collection_name: Optional[str] = None):
        self.collection_name = collection_name or settings.QDRANT_COLLECTION
        self.embedding_svc: EmbeddingService = get_embedding_service()

        # In-memory fallback store
        self.memory_store: List[Dict[str, Any]] = []

        # Qdrant client
        self.qdrant: Optional[Any] = None
        self.is_connected = False
        self._init_qdrant()

    # ─────────────────────────────────────────────────────────────────────────
    # Qdrant Connection
    # ─────────────────────────────────────────────────────────────────────────

    def _init_qdrant(self):
        if not HAS_QDRANT:
            return
        try:
            if settings.QDRANT_CLOUD_URL and settings.QDRANT_API_KEY:
                self.qdrant = QdrantClient(
                    url=settings.QDRANT_CLOUD_URL,
                    api_key=settings.QDRANT_API_KEY,
                    timeout=10.0
                )
            else:
                self.qdrant = QdrantClient(
                    host=settings.QDRANT_HOST,
                    port=settings.QDRANT_PORT,
                    timeout=3.0
                )
            self.qdrant.get_collections()  # health ping
            self.is_connected = True
            print(f"[VectorStore] ✅ Connected to Qdrant")
        except Exception as e:
            print(f"[VectorStore] ⚠️ Qdrant unavailable ({e}), using in-memory store")
            self.is_connected = False

    # ─────────────────────────────────────────────────────────────────────────
    # Indexing
    # ─────────────────────────────────────────────────────────────────────────

    def index_repository(
        self,
        chunks: List[Dict[str, Any]],
        repo_name: str = "repository"
    ):
        """
        Index all semantic chunks from a parsed repository.
        Each chunk must have the CodeChunk fields including 'text' for embedding.
        """
        self.memory_store = []

        if not chunks:
            return

        print(f"[VectorStore] Indexing {len(chunks)} chunks for '{repo_name}'...")

        # Build text list for batch embedding
        texts = [c.get('text', c.get('code_snippet', ''))[:2000] for c in chunks]

        # Generate embeddings (batch)
        vectors = self.embedding_svc.embed_batch(texts)
        print(f"[VectorStore] ✅ Generated {len(vectors)} embeddings "
              f"({'real' if self.embedding_svc.is_real else 'hash fallback'})")

        # Build memory store
        for idx, (chunk, vector) in enumerate(zip(chunks, vectors), 1):
            item = {
                'id':      idx,
                'vector':  vector,
                'payload': {
                    'repo_name':    chunk.get('repo_name', repo_name),
                    'file_path':    chunk.get('file_path', ''),
                    'language':     chunk.get('language', ''),
                    'chunk_type':   chunk.get('chunk_type', 'file_chunk'),
                    'name':         chunk.get('name', ''),
                    'class_name':   chunk.get('class_name', ''),
                    'start_line':   chunk.get('start_line', 1),
                    'end_line':     chunk.get('end_line', 1),
                    'code_snippet': chunk.get('code_snippet', ''),
                    'docstring':    chunk.get('docstring', ''),
                    'text':         texts[idx - 1],
                }
            }
            self.memory_store.append(item)

        # Push to Qdrant if connected
        if self.is_connected and self.qdrant:
            self._push_to_qdrant(repo_name)

    def _push_to_qdrant(self, repo_name: str):
        """Upload all points to Qdrant collection."""
        try:
            # Recreate collection
            self.qdrant.recreate_collection(
                collection_name=self.collection_name,
                vectors_config=VectorParams(size=self.VECTOR_DIM, distance=Distance.COSINE)
            )
            points = [
                PointStruct(
                    id=item['id'],
                    vector=item['vector'],
                    payload=item['payload']
                )
                for item in self.memory_store
            ]
            # Batch upload in chunks of 100
            batch_size = 100
            for i in range(0, len(points), batch_size):
                self.qdrant.upsert(
                    collection_name=self.collection_name,
                    points=points[i:i + batch_size]
                )
            print(f"[VectorStore] ✅ Uploaded {len(points)} points to Qdrant collection '{self.collection_name}'")
        except Exception as e:
            print(f"[VectorStore] Qdrant upload error: {e}")
            self.is_connected = False

    # ─────────────────────────────────────────────────────────────────────────
    # Search
    # ─────────────────────────────────────────────────────────────────────────

    def search(self, query: str, top_k: int = 8) -> List[Dict[str, Any]]:
        """
        Semantic similarity search.
        Returns top_k payload dicts ordered by relevance.
        """
        if not self.memory_store:
            return []

        query_vec = self.embedding_svc.embed_text(query)

        # Try Qdrant first
        if self.is_connected and self.qdrant:
            try:
                results = self.qdrant.search(
                    collection_name=self.collection_name,
                    query_vector=query_vec,
                    limit=top_k,
                    with_payload=True,
                )
                return [r.payload for r in results]
            except Exception as e:
                print(f"[VectorStore] Qdrant search error: {e}")

        # In-memory cosine similarity
        scored: List[Tuple[float, Dict[str, Any]]] = []
        for item in self.memory_store:
            sim = self._cosine_similarity(query_vec, item['vector'])
            # Boost by keyword overlap for better precision
            keyword_boost = self._keyword_boost(query, item['payload'])
            scored.append((sim + keyword_boost * 0.15, item['payload']))

        scored.sort(key=lambda x: x[0], reverse=True)
        return [payload for _, payload in scored[:top_k]]

    def search_by_type(self, query: str, chunk_type: str, top_k: int = 5) -> List[Dict[str, Any]]:
        """Search filtered by chunk_type (class, function, method, etc.)."""
        results = self.search(query, top_k=top_k * 3)
        filtered = [r for r in results if r.get('chunk_type') == chunk_type]
        return filtered[:top_k]

    def get_stats(self) -> Dict[str, Any]:
        """Return statistics about the indexed collection."""
        total      = len(self.memory_store)
        by_type    = {}
        by_lang    = {}
        by_file    = set()
        for item in self.memory_store:
            p = item['payload']
            ct = p.get('chunk_type', 'unknown')
            by_type[ct] = by_type.get(ct, 0) + 1
            lang = p.get('language', 'Unknown')
            by_lang[lang] = by_lang.get(lang, 0) + 1
            by_file.add(p.get('file_path', ''))

        return {
            'total_chunks':    total,
            'files_indexed':   len(by_file),
            'by_type':         by_type,
            'by_language':     by_lang,
            'embedding_model': settings.EMBEDDING_MODEL if self.embedding_svc.is_real else 'hash-fallback',
            'qdrant_connected': self.is_connected,
            'collection':      self.collection_name,
        }

    # ─────────────────────────────────────────────────────────────────────────
    # Utilities
    # ─────────────────────────────────────────────────────────────────────────

    def _cosine_similarity(self, a: List[float], b: List[float]) -> float:
        dot  = sum(x * y for x, y in zip(a, b))
        norm_a = math.sqrt(sum(x * x for x in a)) or 1.0
        norm_b = math.sqrt(sum(x * x for x in b)) or 1.0
        return dot / (norm_a * norm_b)

    def _keyword_boost(self, query: str, payload: Dict[str, Any]) -> float:
        """Small keyword overlap boost for in-memory search."""
        q_words  = set(re.findall(r'\w+', query.lower()))
        name     = payload.get('name', '').lower()
        fp       = payload.get('file_path', '').lower()
        snippet  = payload.get('code_snippet', '').lower()[:500]
        score = 0.0
        for w in q_words:
            if w in name:       score += 1.0
            elif w in fp:       score += 0.5
            elif w in snippet:  score += 0.2
        return min(score, 1.0)
