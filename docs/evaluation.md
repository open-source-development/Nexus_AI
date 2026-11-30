# Evaluation plan

How NEXUS AI measures itself, and what it deliberately refuses to measure.

## Retrieval

- **Recall@k**, **Mean Reciprocal Rank**, **nDCG**, **Precision@k** computed on a manually
  reviewed set of questions.
- Scoring set: answerable questions, multi-hop questions, ambiguous questions, conflicting
  passages, unanswerable questions. Abstention is scored as correct behaviour.
- Reports sample size and construction method; percentages come from a small sample.

## Answer quality

- The answer step is **extractive**: sentences are copied from the retrieved passages, so the
  text of the answer is by construction present in the evidence.
- Grounding check: every displayed citation must resolve to a retrieved chunk id.
- Invalid citations are stripped and surfaced; the answer never renders an unverified citation.
- Semantic quality beyond grounding (factual accuracy, faithfulness) is **not** measured in this
  release and must not be claimed.

## Modelling

- R², RMSE, MAE for regression; accuracy, macro precision/recall/F1, confusion matrix and
  threshold analysis for classification, computed on a seeded hold-out split plus 5-fold CV on
  the training pool.
- Reproducibility: same seed → same split → same metrics.

## Honest limitations recorded in code

- Synthetic datasets are used for interactive demos; they cannot stand in for real measurements.
- The from-scratch transformer and neural demos use seeded random projections, labelled as such.
- The extractive answer step is lexical, so a synonym the retriever has never seen can cause a
  correct answer to be missed. Abstention is reported rather than papered over.
- No production traffic, no latency at scale, no cost-per-user claims are recorded yet.
