# Retrieval and evaluation plan

The retrieval baseline is lexical. Documents are extracted, normalised and split into
overlapping chunks that retain their source title, chunk index and character offsets. BM25
scores candidates by term frequency saturation and document-length normalisation; TF-IDF
cosine similarity provides a second length-normalised signal. A hybrid score combines the
two after min-max normalisation. Dense embeddings are deliberately deferred until the
lexical baseline has been measured.

## Retrieval metrics

Recall at k measures whether the correct passage appears in the top k results. Mean
reciprocal rank rewards putting the first correct passage near the top. nDCG accounts for
graded relevance where a binary judgement is too coarse. Precision at k is reported as well,
because a retriever that returns many irrelevant passages makes citation validation harder.

## Answer quality

The answer step is extractive: sentences are copied from the retrieved passages and each one
carries the id of the passage it came from. Grounding is then checked in application code —
every citation displayed must map to a retrieved chunk id. A sentence with no citation is a
warning sign, and a citation is not proof of correctness either, so a reviewer still has to
read the passage. The evaluation set contains answerable questions, multi-hop questions,
ambiguous questions, questions with conflicting passages and questions that are simply
unanswerable. Abstention on unanswerable questions is scored as a success, not a failure.

## Sample size

The manually reviewed evaluation set is small. Reporting a percentage from twenty questions
as if it were a general reliability claim would be dishonest. The report states the sample
size, the construction method and the failure cases. Metrics are reproducible from the
saved configuration and the recorded seed.

## What is not measured

No claim is made about production traffic capacity, latency at scale or cost per user. Those
require load testing against a deployed preview and inspection of the platform's own usage
dashboards.
