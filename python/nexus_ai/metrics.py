"""Placeholder for local metric helpers used by experiment scripts."""

from typing import Sequence


def regression_r2(y_true: Sequence[float], y_pred: Sequence[float]) -> float:
    if len(y_true) < 2:
        return 0.0
    mean = sum(y_true) / len(y_true)
    total = sum((value - mean) ** 2 for value in y_true)
    residual = sum((y_true[i] - y_pred[i]) ** 2 for i in range(len(y_true)))
    return 1 - (residual / total) if total else 0.0
