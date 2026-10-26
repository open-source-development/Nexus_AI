"""Local experiment tests for NEXUS AI."""

import unittest

from nexus_ai.metrics import regression_r2
from nexus_ai.nlp import normalize_text, tokenize
from nexus_ai.retrieval import build_chunks


class NlpTests(unittest.TestCase):
    def test_normalises_whitespace(self) -> None:
        self.assertEqual(normalize_text("  hello   world \n\n "), "hello world ")

    def test_tokenises(self) -> None:
        self.assertEqual(tokenize("Hello, World!"), ["hello", "world"])


class RetrievalTests(unittest.TestCase):
    def test_chunks_contain_offsets(self) -> None:
        chunks = build_chunks("One two three four. Five six.", size=12, overlap=4, max_chunks=5)
        self.assertGreaterEqual(len(chunks), 1)
        self.assertEqual(chunks[0]["start"], 0)


class MetricsTests(unittest.TestCase):
    def test_r2_perfect_prediction(self) -> None:
        self.assertAlmostEqual(regression_r2([1.0, 2.0, 3.0], [1.0, 2.0, 3.0]), 1.0)


if __name__ == "__main__":
    unittest.main()
