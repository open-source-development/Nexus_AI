"""NEXUS AI local experiment package.

The TypeScript implementation in ``lib/`` is authoritative for the product. This
package is a portable, standard-library-only companion used by the local experiment
scripts, so the same rules can be checked from a Python notebook or a test run.

Nothing here is imported by the deployed application.
"""

__version__ = "3.0.0"

__all__ = ["__version__"]
