# 0004 — Remove the generative provider layer

Date: 2026-11-09

Status: Accepted

Context: Version 3.0 shipped an optional generative layer: a server-side Gemini adapter behind
`/api/gemini`, a task registry (`explain_concept`, `summarise`, `extract_structured`,
`grounded_answer`), and two lab pages (`/ai-lab` and `/gemini-lab`) that exposed it. The layer
needed an API key, a quota, a prompt builder and a fallback path, and it duplicated the same
lab under two routes.

It was also the only part of the application whose output could not be traced back to a
deterministic computation. That is the property the rest of the product is built around, and
the provider layer was the one place it did not hold.

Options considered:

1. Keep the provider layer and fix the duplicate route.
2. Keep the provider layer but make the fallback the default.
3. Remove the provider layer entirely and make the answer step extractive.

Decision: Option 3.

Rationale:

- Every remaining module already computes its result in front of the visitor. The provider was
  the exception, not the rule.
- An extractive answer copies sentences from the retrieved passages and cites the chunk id
  they came from, so the answer text is by construction present in the evidence. That is a
  stronger guarantee than a citation attached to generated prose.
- There is no key to store, leak or rotate, and no quota to exhaust. The request path has no
  third-party dependency at all, which removes a whole class of failure and a whole class of
  documentation.
- The duplicated lab routes go away with it.

Consequences:

- The answer step is lexical. It cannot match a synonym it has never seen, so it abstains on
  some questions the evidence would otherwise answer. Abstention is reported as an outcome in
  the UI, not hidden.
- Paraphrase, summarisation and structured extraction are no longer available as features.
  The extractive answer covers the retrieval use case; the others can be reintroduced later
  behind a clearly separated boundary if they are ever justified.
- `/api/rag/answer` remains, with the same request and response shape minus the provider
  fields. The citation audit is unchanged.
- `lib/llm/` is deleted. The deterministic grounding logic lives in `lib/retrieval/grounded.ts`
  next to the retrieval code it depends on.

Consequences for future work:

- Adding a model provider back is a new decision record, not a configuration change.
