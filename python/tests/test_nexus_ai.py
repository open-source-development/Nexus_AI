"""Local experiment tests for NEXUS AI.

Run with the standard library only:

    python -m unittest discover -s tests
"""

import unittest

from nexus_ai.experiments import column_summary, describe
from nexus_ai.metrics import (
    confusion_matrix,
    regression_metrics,
    regression_r2,
    threshold_metrics,
)
from nexus_ai.nlp import fold_diacritics, normalize_text, sentences, tokenize, word_frequencies
from nexus_ai.retrieval import build_chunks, build_index, retrieve, search_bm25


class NlpTests(unittest.TestCase):
    def test_normalises_whitespace(self) -> None:
        self.assertEqual(normalize_text("  hello   world \n\n "), "hello world")

    def test_tokenises(self) -> None:
        self.assertEqual(tokenize("Hello, World!"), ["hello", "world"])

    def test_tokenise_keeps_numbers_by_default(self) -> None:
        self.assertEqual(tokenize("Room 101 is ready"), ["room", "101", "is", "ready"])

    def test_tokenize_can_drop_numbers(self) -> None:
        self.assertEqual(tokenize("Room 101 is ready", keep_numbers=False), ["room", "is", "ready"])

    def test_tokenize_removes_stopwords(self) -> None:
        self.assertEqual(tokenize("the quick brown fox", remove_stopwords=True), ["quick", "brown", "fox"])

    def test_tokenize_respects_min_length(self) -> None:
        self.assertEqual(tokenize("a bb ccc", min_length=2), ["bb", "ccc"])

    def test_folds_diacritics(self) -> None:
        self.assertEqual(fold_diacritics("café"), "cafe")

    def test_splits_sentences(self) -> None:
        self.assertEqual(sentences("One. Two! Three?"), ["One.", "Two!", "Three?"])

    def test_counts_word_frequencies(self) -> None:
        counts = dict(word_frequencies(["a", "b", "a"]))
        self.assertEqual(counts["a"], 2)
        self.assertEqual(counts["b"], 1)


class RetrievalTests(unittest.TestCase):
    def test_chunks_contain_offsets(self) -> None:
        chunks = build_chunks("One two three four. Five six.", size=12, overlap=4, max_chunks=5)
        self.assertGreaterEqual(len(chunks), 1)
        self.assertEqual(chunks[0]["start"], 0)

    def test_chunks_respect_max_count(self) -> None:
        chunks = build_chunks("word " * 200, size=20, overlap=4, max_chunks=3)
        self.assertEqual(len(chunks), 3)

    def test_bm25_ranks_the_matching_chunk_first(self) -> None:
        chunks = build_chunks("The scaler is fitted on training rows only.", size=200, overlap=0)
        chunks += build_chunks("BM25 ranks passages using term frequency saturation.", size=200, overlap=0)
        index = build_index(chunks)
        results = search_bm25(index, "bm25 term frequency", 2)
        self.assertGreater(len(results), 0)
        self.assertIn("BM25", results[0]["chunk"]["text"])

    def test_bm25_returns_nothing_for_an_unrelated_query(self) -> None:
        index = build_index(build_chunks("A short passage about retrieval.", size=200, overlap=0))
        self.assertEqual(search_bm25(index, "quantum chromodynamics", 3), [])

    def test_hybrid_scores_stay_in_a_comparable_range(self) -> None:
        index = build_index(build_chunks("Retrieval uses BM25 to score evidence.", size=200, overlap=0))
        results = retrieve(index, "retrieval bm25", 3, "hybrid")
        self.assertGreater(results[0]["score"], 0)
        self.assertLessEqual(results[0]["score"], 1)


class MetricsTests(unittest.TestCase):
    def test_r2_perfect_prediction(self) -> None:
        self.assertAlmostEqual(regression_r2([1.0, 2.0, 3.0], [1.0, 2.0, 3.0]), 1.0)

    def test_r2_is_zero_without_variance(self) -> None:
        self.assertEqual(regression_r2([2.0, 2.0, 2.0], [2.0, 2.0, 2.0]), 0.0)

    def test_regression_metrics_report_sample_size(self) -> None:
        metrics = regression_metrics([1.0, 2.0, 3.0], [1.0, 2.0, 3.0])
        self.assertEqual(metrics["n"], 3)
        self.assertAlmostEqual(metrics["rmse"], 0.0)

    def test_confusion_matrix_counts_cells(self) -> None:
        result = confusion_matrix([0, 0, 1, 1], [0, 1, 1, 1], ["no", "yes"])
        self.assertEqual(result["matrix"], [[1, 1], [0, 2]])
        self.assertAlmostEqual(result["accuracy"], 0.75)

    def test_threshold_metrics_trade_precision_for_recall(self) -> None:
        probabilities = [0.9, 0.4, 0.2, 0.1]
        actuals = [1, 0, 1, 0]
        strict = threshold_metrics(probabilities, actuals, 0.5)
        loose = threshold_metrics(probabilities, actuals, 0.15)
        self.assertGreater(strict["precision"], loose["precision"])
        self.assertGreater(loose["recall"], strict["recall"])


class ExperimentTests(unittest.TestCase):
    dataset = [
        {"name": "a", "score": 1, "passed": True},
        {"name": "b", "score": 2, "passed": False},
    ]

    def test_describe_infers_column_types(self) -> None:
        result = describe(self.dataset)
        self.assertEqual(result["rows"], 2)
        self.assertEqual(result["types"]["score"], "integer")
        self.assertEqual(result["types"]["passed"], "boolean")
        self.assertEqual(result["types"]["name"], "text")

    def test_column_summary_counts_missing_values(self) -> None:
        summary = column_summary([{"x": 1}, {"x": None}], "x")
        self.assertEqual(summary["count"], 1)
        self.assertEqual(summary["missing"], 1)
        self.assertTrue(summary["numeric"])


if __name__ == "__main__":
    unittest.main()
