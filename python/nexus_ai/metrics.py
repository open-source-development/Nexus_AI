"""Regression and classification metrics for local experiment scripts.

Mirrors ``lib/ml/metrics.ts``. Only the standard library is used, so the
module can be imported and tested without the scientific stack.
"""

from __future__ import annotations

from collections.abc import Sequence


def mean(values: Sequence[float]) -> float:
    """Arithmetic mean. Returns ``nan`` for an empty sequence."""
    if not values:
        return float("nan")
    return sum(values) / len(values)


def mae(y_true: Sequence[float], y_pred: Sequence[float]) -> float:
    """Mean absolute error."""
    return mean([abs(actual - predicted) for actual, predicted in zip(y_true, y_pred)])


def mse(y_true: Sequence[float], y_pred: Sequence[float]) -> float:
    """Mean squared error."""
    return mean([(actual - predicted) ** 2 for actual, predicted in zip(y_true, y_pred)])


def rmse(y_true: Sequence[float], y_pred: Sequence[float]) -> float:
    """Root mean squared error."""
    return mse(y_true, y_pred) ** 0.5


def regression_r2(y_true: Sequence[float], y_pred: Sequence[float]) -> float:
    """Coefficient of determination.

    Returns ``0`` when the target has no variance, matching
    ``r2`` in ``lib/ml/metrics.ts``.
    """
    if len(y_true) < 2:
        return 0.0
    y_mean = mean(y_true)
    ss_tot = sum((value - y_mean) ** 2 for value in y_true)
    if ss_tot == 0:
        return 0.0
    ss_res = sum((actual - predicted) ** 2 for actual, predicted in zip(y_true, y_pred))
    return 1 - (ss_res / ss_tot)


def regression_metrics(y_true: Sequence[float], y_pred: Sequence[float]) -> dict[str, float]:
    """All regression metrics in one dictionary."""
    return {
        "mae": mae(y_true, y_pred),
        "mse": mse(y_true, y_pred),
        "rmse": rmse(y_true, y_pred),
        "r2": regression_r2(y_true, y_pred),
        "n": len(y_true),
    }


def confusion_matrix(
    y_true: Sequence[int],
    y_pred: Sequence[int],
    labels: Sequence[str],
) -> dict[str, object]:
    """Confusion matrix plus per-class precision, recall and F1.

    Mirrors ``confusionMatrix`` in ``lib/ml/metrics.ts``.
    """
    size = len(labels)
    matrix = [[0] * size for _ in range(size)]

    for actual, predicted in zip(y_true, y_pred):
        if 0 <= actual < size and 0 <= predicted < size:
            matrix[actual][predicted] += 1

    per_class: list[dict[str, object]] = []
    for index, label in enumerate(labels):
        true_positive = matrix[index][index]
        false_negative = sum(value for i, value in enumerate(matrix[index]) if i != index)
        false_positive = sum(row[index] for i, row in enumerate(matrix) if i != index)
        support = sum(matrix[index])

        precision = true_positive / (true_positive + false_positive) if (true_positive + false_positive) else 0.0
        recall = true_positive / (true_positive + false_negative) if (true_positive + false_negative) else 0.0
        f1 = (2 * precision * recall) / (precision + recall) if (precision + recall) else 0.0

        per_class.append(
            {
                "label": label,
                "support": support,
                "precision": precision,
                "recall": recall,
                "f1": f1,
            }
        )

    correct = sum(matrix[i][i] for i in range(size))
    total = len(y_true)

    return {
        "labels": list(labels),
        "matrix": matrix,
        "accuracy": correct / total if total else 0.0,
        "macro_precision": mean([entry["precision"] for entry in per_class]),
        "macro_recall": mean([entry["recall"] for entry in per_class]),
        "macro_f1": mean([entry["f1"] for entry in per_class]),
        "per_class": per_class,
        "n": total,
    }


def threshold_metrics(
    probabilities: Sequence[float],
    y_true: Sequence[int],
    threshold: float,
) -> dict[str, object]:
    """Binary threshold analysis. Mirrors ``thresholdMetrics`` in ``lib/ml/metrics.ts``."""
    true_positive = false_positive = true_negative = false_negative = 0
    predicted: list[int] = []

    for probability, actual in zip(probabilities, y_true):
        prediction = 1 if probability >= threshold else 0
        predicted.append(prediction)
        if prediction == 1 and actual == 1:
            true_positive += 1
        elif prediction == 1 and actual == 0:
            false_positive += 1
        elif prediction == 0 and actual == 0:
            true_negative += 1
        else:
            false_negative += 1

    precision = (
        true_positive / (true_positive + false_positive)
        if (true_positive + false_positive)
        else 0.0
    )
    recall = (
        true_positive / (true_positive + false_negative)
        if (true_positive + false_negative)
        else 0.0
    )
    f1 = (2 * precision * recall) / (precision + recall) if (precision + recall) else 0.0
    total = len(probabilities)

    return {
        "predicted": predicted,
        "tp": true_positive,
        "fp": false_positive,
        "tn": true_negative,
        "fn": false_negative,
        "precision": precision,
        "recall": recall,
        "f1": f1,
        "accuracy": (true_positive + true_negative) / total if total else 0.0,
    }


def standard_deviation(values: Sequence[float]) -> float:
    """Sample standard deviation. Returns ``0`` for fewer than two values."""
    if len(values) < 2:
        return 0.0
    m = mean(values)
    return (sum((value - m) ** 2 for value in values) / (len(values) - 1)) ** 0.5
