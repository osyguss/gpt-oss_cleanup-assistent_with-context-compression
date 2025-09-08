from typing import Iterable, Optional, List, Dict
from uuid import uuid4

from openai import OpenAI
from qdrant_client import QdrantClient
from qdrant_client.http import models as rest

QDRANT_URL = "http://ai01.fis-asp.de:6333" #local docker network seems to not work properly
EMBED_BASE_URL = "http://ai01.fis-asp.de:8002/v1" # OpenAI-compatible embeddings endpoint on ollama
EMBED_MODEL = "jina/jina-embeddings-v2-base-de:latest"
# COLLECTION_NAME = "gpt_aufrauem_assistent"
COLLECTION_NAME = "TEST"

# api_key can be anything if your endpoint doesn't require auth
oaiclient = OpenAI(base_url=EMBED_BASE_URL, api_key="EMPTY")
qdrant_client = QdrantClient(url=QDRANT_URL)
print("created qdrant client ")

def _collection_exists(name: str) -> bool:
    try:
        qdrant_client.get_collection(name)
        print(f"Collection '{name}' exists.")
        return True
    except Exception:
        return False

def _ensure_collection(name: str, dim: int):    
    if _collection_exists(name):
        return
    qdrant_client.create_collection(
        collection_name=name,
        vectors_config=rest.VectorParams(size=dim, distance=rest.Distance.COSINE),
    )
    print(f"Collection '{name}' created with dimension {dim}.")

def _embed(texts: List[str]) -> List[List[float]]:
    # Call your /v1/embed endpoint via OpenAI client
    print(f"Embedding {len(texts)} texts with model {EMBED_MODEL}")
    resp = oaiclient.embeddings.create(model=EMBED_MODEL, input=texts)
    print(f"Received embeddings for {len(resp.data)} texts.")
    # Keep the order; each item has .embedding
    return [d.embedding for d in resp.data]

def upsert_chunk(
    texts: List[str],
    metadatas: Optional[List[Dict]] = None,
    ids: Optional[List[str]] = None,
) -> int:
    """Embed the given chunk of texts and upsert into an existing Qdrant collection."""
    _ensure_collection(COLLECTION_NAME, 768)
    if metadatas is None:
        metadatas = [{} for _ in texts]
    if ids is None:
        ids = [str(uuid4()) for _ in texts]

    # 1) embed
    vectors = _embed(texts)

    # 2) build points and upsert
    points = [
        rest.PointStruct(
            id=pid,
            vector=vec,
            payload={**(meta or {}), "text": txt},
        )
        for pid, txt, meta, vec in zip(ids, texts, metadatas, vectors)
    ]
    qdrant_client.upsert(collection_name=COLLECTION_NAME, points=points, wait=True)
    return f"Saved {len(points)} points into collection '{COLLECTION_NAME}'."


def query_closest_chunk(query : str, k: int = 5) -> List[Dict]:
    """Query the closest chunks to the given query string."""
    _ensure_collection(COLLECTION_NAME, 768)
    # 1) embed query
    query_vector = _embed([query])[0]

    # 2) search for closest points
    search_result = qdrant_client.search(
        collection_name=COLLECTION_NAME,
        query_vector=query_vector,
        limit=k,
        with_vectors=False,  # We don't need the vectors in the response
    )
    
    return {"output" : [
        {"id": point.id, "score": point.score, "payload": point.payload}
        for point in search_result
    ] }