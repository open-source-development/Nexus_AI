"""Deterministic text utilities for local experiment scripts.

The TypeScript implementations in ``lib/nlp`` are authoritative; this Python module is a
portable companion used by the local experiment pipeline and mirrors the same rules.

Only the standard library is used, so the package can be imported and tested without
installing the scientific stack.
"""

from __future__ import annotations

import re
import unicodedata

STOPWORDS: frozenset[str] = frozenset(
    """
    a about above after again against all am an and any are aren't as at be because been
    before being below between both but by can can't cannot could couldn't did didn't do
    does doesn't doing don't down during each few for from further had hadn't has hasn't
    have haven't having he he'd he'll he's her here here's hers herself him himself his
    how how's i i'd i'll i'm i've if in into is isn't it it's its itself let's me more
    most mustn't my myself no nor not of off on once only or other ought our ours
    ourselves out over own same shan't she she'd she'll she's should shouldn't so some
    such than that that's the their theirs them themselves then there there's these
    they'd they'll they're they've this those through to too under until up very was
    wasn't we we'd we'll we're we've were weren't what what's when when's where where's
    which while who who's whom why why's with won't would wouldn't you you'd you'll
    you're you've your yours yourself yourselves
    """.split()
)

# Mirrors the TypeScript token pattern: a letter run (with marks and apostrophes)
# or a run of digits.
_TOKEN_PATTERN = re.compile(r"[^\W\d_][^\W\d_]*|\d+", re.UNICODE)


def normalize_text(text: str) -> str:
    """Trim, collapse whitespace and normalise Unicode form (NFKC).

    Mirrors ``normalizeText`` in ``lib/nlp/tokenize.ts``.
    """
    return " ".join(unicodedata.normalize("NFKC", text).split())


def fold_diacritics(text: str) -> str:
    """Strip combining marks, e.g. ``café`` → ``cafe``.

    Mirrors ``foldDiacritics`` in ``lib/nlp/tokenize.ts``.
    """
    decomposed = unicodedata.normalize("NFD", text)
    return "".join(char for char in decomposed if not unicodedata.combining(char))


def tokenize(
    text: str,
    lowercase: bool = True,
    remove_stopwords: bool = False,
    min_length: int = 1,
    keep_numbers: bool = True,
    fold: bool = False,
) -> list[str]:
    """Tokenise text into words and numbers.

    Mirrors ``tokenize`` in ``lib/nlp/tokenize.ts`` closely enough that the two
    implementations produce the same tokens for the same input.

    Args:
        text: Input text.
        lowercase: Lowercase the tokens before matching (default ``True``).
        remove_stopwords: Drop English stop words (default ``False``).
        min_length: Drop tokens shorter than this (default ``1``).
        keep_numbers: Keep numeric tokens (default ``True``).
        fold: Strip diacritics (default ``False``).
    """
    source = unicodedata.normalize("NFKC", text)
    if lowercase:
        source = source.lower()
    if fold:
        source = fold_diacritics(source)

    tokens = _TOKEN_PATTERN.findall(source)

    result: list[str] = []
    for token in tokens:
        if not keep_numbers and token.isdigit():
            continue
        if remove_stopwords and token in STOPWORDS:
            continue
        if len(token) < min_length:
            continue
        result.append(token)
    return result


def sentences(text: str) -> list[str]:
    """Split text into sentences.

    Mirrors ``sentences`` in ``lib/nlp/tokenize.ts``.
    """
    parts = re.split(r"(?<=[.!?…])\s+|\n{2,}", text)
    return [part.strip() for part in parts if part.strip()]


def word_frequencies(tokens: list[str]) -> list[tuple[str, int]]:
    """Count token frequencies, ordered by descending count then alphabetically."""
    counts: dict[str, int] = {}
    for token in tokens:
        counts[token] = counts.get(token, 0) + 1
    return sorted(counts.items(), key=lambda entry: (-entry[1], entry[0]))


def ngrams(tokens: list[str], n: int) -> list[str]:
    """Produce contiguous n-grams from a token list."""
    if n < 1 or len(tokens) < n:
        return []
    return [" ".join(tokens[i : i + n]) for i in range(len(tokens) - n + 1)]


def text_stats(raw: str, tokens: list[str]) -> dict[str, float]:
    """Summarise a piece of text. Mirrors ``textStats`` in ``lib/nlp/tokenize.ts``."""
    unique = set(tokens)
    total_chars = sum(len(token) for token in tokens)
    token_count = len(tokens)
    return {
        "characters": len(raw),
        "characters_no_spaces": len(re.sub(r"\s", "", raw)),
        "vocabulary": len(unique),
        "tokens": token_count,
        "sentences": len(sentences(raw)),
        "avg_word_length": total_chars / token_count if token_count else 0.0,
        "lexical_diversity": len(unique) / token_count if token_count else 0.0,
    }
