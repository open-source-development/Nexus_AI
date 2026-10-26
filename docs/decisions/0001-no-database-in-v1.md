# 0001 — No database in v1

Date: 2026-10-26

Status: Accepted

Context: NEXUS AI v3.0 is delivered as a public portfolio application on the Vercel Hobby tier
with no budget for paid infrastructure and no willingness to host personal data before the product
has proven user value.

Options considered:

1. Managed database (Postgres) from day one — simplest data layer for saved experiments.
2. Managed KV store (Upstash/Redis) for saved sessions and experiment state.
3. Local files only — sample data shipped in-repo, experiments exported as artifacts.

Decision: Option 3 for the public application, with an explicit admission path.

Consequences:

- No database means no migration work, no secrets for a DB, and a smaller blast radius.
- Saved private experiments are out of scope; users who need persistence must run the open-source
  stack locally and export artifacts.
- The decision is re-evaluated when private collections are requested (likely P2 or later).

Consequences for future work:

- Any change requires a new decision record.
