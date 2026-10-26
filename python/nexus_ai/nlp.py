"""Deterministic text utilities for local experiment scripts.

The TypeScript implementations in ``lib/nlp`` are authoritative; this Python module is a
portable companion used by the local experiment pipeline and mirrors the same rules.
"""


def normalize_text(text: str) -> str:
    return " ".join(text.replace("\r", "").replace("\n", " ").split())


def tokenize(text: str, lowercase: bool = True, remove_stopwords: bool = False, min_length: int = 1) -> list[str]:
    import re

    source = text.lower() if lowercase else text
    tokens = re.findall(r"[a-z0-9]+", source)
    if remove_stopwords:
        stop = {
            "a", "an", "and", "are", "as", "at", "be", "but", "by", "for", "if", "in", "into",
            "is", "it", "no", "not", "of", "on", "or", "such", "that", "the", "their", "then",
            "there", "these", "they", "this", "to", "was", "will", "with",
        }
        tokens = [token for token in tokens if token and (len(token) >= min_length) and token not in stop]
    return tokens
