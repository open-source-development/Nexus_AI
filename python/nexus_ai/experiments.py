"""Local experiment scripts for NEXUS AI.

Intended to be run from a checkout with the scientific Python stack installed. These are not
called from the public serverless request path.
"""


def describe(dataset: list[dict]) -> dict:
    columns = sorted({key for row in dataset for key in row})
    return {
        "rows": len(dataset),
        "columns": columns,
    }
