# Security

Threat model and controls for NEXUS AI version 3.0.

## Trust boundaries

1. **Browser → deterministic engine.** Untrusted user text enters pure functions. No state is
   mutated, no network is used, all sizes are bounded by input validation.
2. **Browser → server route.** Untrusted payloads enter a Zod-validated schema with strict
   bounds on body size, string lengths and array sizes.
3. **Document content → answer step.** Documents are untrusted input. Their text is only ever
   read, tokenised and scored; it is never executed, never interpreted as policy and never
   concatenated into anything that grants capability.
4. **Server → response.** The only server-side state is an in-process rate-limit counter. No
   document body, request payload or user content is written anywhere.

## Controls

- **No third-party credentials.** There is no model provider in the request path, so there is no
  API key to store, leak or rotate. The client bundle contains no secret material because there
  is none.
- **Validation**: all API inputs pass Zod schemas with strict bounds (body size, string lengths,
  array sizes, enums).
- **Abuse controls**: per-client sliding-window rate limit and a daily request budget per
  instance. No retry storm, no unbounded work.
- **Failure handling**: errors map to a structured `{ error: { code, message, details? } }`
  envelope. No stack trace crosses the API boundary and no failure is disguised as a plausible
  result.
- **Log hygiene**: sanitised error codes only. No payloads or document bodies in logs.
- **Data handling**: no real user data; demo uploads are processed in memory and discarded.
  No third-party analytics are added during the P0/P1 releases.

## Known limits

- Rate limiting is per server instance. A shared store is required before horizontal scale-out.
- A citation proves that a passage id resolves. It does not prove the sentence is correct, and
  the UI says so next to every answer.
- The extractive answer step is lexical, so it can abstain on a question the evidence would
  otherwise answer. Abstention is a reported outcome, not a silent failure.
- Abuse prevention is best-effort at application level; platform-level controls remain
  authoritative.
