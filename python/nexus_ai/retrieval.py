"""Local retrieval helpers mirroring the BM25 + TF-IDF baseline."""

from typing import Any


def build_chunks(text: str, size: int = 520, overlap: int = 80, max_chunks: int = 40) -> list[dict]:
    cleaned = " ".join(text.split())
    chunks: list[dict] = []
    position = 0
    while position < len(cleaned) and len(chunks) < max_chunks:
        end = min(len(cleaned), position + size)
        chunk = cleaned[position:end].strip()
        if chunk:
            chunks.append(
                {
                    "id": f"doc#c{len(chunks)}",
                    "index": len(chunks),
                    "text": chunk,
                    "start": position,
                    "end": end,
                }
            )
        if end >= len(cleaned):
            break
        position = max(position + 1, end - overlap)
    return chunks
