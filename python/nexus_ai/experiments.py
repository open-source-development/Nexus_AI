"""Local experiment scripts for NEXUS AI.

Intended to be run from a checkout with the scientific Python stack installed. These are not
called from the public serverless request path.
"""

from __future__ import annotations

from collections.abc import Sequence
from typing import Any


def describe(dataset: Sequence[dict[str, Any]]) -> dict[str, Any]:
    """Summarise a table of records: row count, columns and inferred cell types.

    A local helper used by the experiment scripts to sanity-check a loaded dataset
    before it is handed to a model.
    """
    columns = sorted({key for row in dataset for key in row})
    types: dict[str, str] = {}

    for column in columns:
        values = [row[column] for row in dataset if column in row and row[column] is not None]
        if not values:
            types[column] = "empty"
        elif all(isinstance(value, bool) for value in values):
            types[column] = "boolean"
        elif all(isinstance(value, int) and not isinstance(value, bool) for value in values):
            types[column] = "integer"
        elif all(isinstance(value, (int, float)) and not isinstance(value, bool) for value in values):
            types[column] = "number"
        else:
            types[column] = "text"

    return {
        "rows": len(dataset),
        "columns": columns,
        "types": types,
    }


def column_summary(dataset: Sequence[dict[str, Any]], column: str) -> dict[str, Any]:
    """Summarise one column: count, missing values, distinct values and numeric stats."""
    values = [row.get(column) for row in dataset]
    present = [value for value in values if value is not None]
    numeric = [float(value) for value in present if isinstance(value, (int, float)) and not isinstance(value, bool)]

    summary: dict[str, Any] = {
        "column": column,
        "count": len(present),
        "missing": len(values) - len(present),
        "distinct": len(set(present)),
        "numeric": len(numeric) == len(present) and bool(present),
    }

    if summary["numeric"] and numeric:
        ordered = sorted(numeric)
        summary["min"] = ordered[0]
        summary["max"] = ordered[-1]
        summary["mean"] = sum(numeric) / len(numeric)

    return summary
