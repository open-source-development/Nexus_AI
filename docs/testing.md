# Testing strategy

## Commands

```bash
npm run typecheck   # tsc --noEmit (strict)
npm test            # Jest + ts-jest
npm run build       # Next.js production build (webpack)
```

## Runner choice

Jest with `ts-jest` is used instead of Vitest because the test runner and its transform are pure
JavaScript. On locked-down Windows machines, native test-runner binaries (`rollup`,
`@rolldown/binding-*`) can be blocked by an application-control policy, which breaks Vitest before
a single test runs. A pure-JS runner keeps the suite executable everywhere.

## What is covered

| Suite | Area | Representative assertions |
| --- | --- | --- |
| `tests/nlp.test.ts` | Tokenisation, TF-IDF | Unicode letters survive tokenisation; diacritic folding; stop-word removal; smoothed IDF is positive; cosine of a document with itself is 1; disjoint texts score 0. |
| `tests/data.test.ts` | CSV parsing, profiling | Quoted commas, escaped quotes and embedded newlines parse correctly; delimiter detection; row padding; type inference; quartiles; filters; numeric sort order. |
| `tests/ml.test.ts` | Metrics, splits, learners | R² of a perfect prediction is 1; confusion matrix counts; threshold movement trades precision for recall; splits are seed-deterministic; stratified split preserves class balance; linear regression recovers `y = 3x + 2`; logistic regression separates clusters; k-NN classifies correctly. |
| `tests/models.test.ts` | MLP, attention | Softmax sums to 1 and survives `-Infinity`; causal masking zeroes future positions; seeded projections are reproducible; the MLP reduces loss and exceeds 90% accuracy on separable data; parameter counts match the architecture. |
| `tests/retrieval.test.ts` | Chunking, BM25, citations, grounded answers | Chunk offsets are ordered; BM25 ranks the matching document first; an unrelated query returns nothing; invented citation ids are stripped while valid ids survive; the extractive answer cites the passage it copied from and abstains when no passage shares vocabulary with the question. |
| `tests/limits.test.ts` | Rate limiting | The Nth request inside a window is allowed and the N+1th is blocked; windows are per key; expired hits are released. |

## Deliberate gaps

- No browser end-to-end suite. The interactive modules were manually verified in a real browser
  (data loading, model training, retrieval and citation audit) but no automated E2E harness is
  included yet.
- No load or concurrency testing, so no capacity numbers are claimed.
- No property-based testing for the CSV parser beyond the hand-written edge cases above.
- The Python package has a small `unittest` suite that runs on the standard library alone; the
  scientific stack is optional and not exercised in CI.
