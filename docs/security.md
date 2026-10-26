# Security

Threat model and controls for NEXUS AI version 3.0.

## Trust boundaries

1. **Browser → deterministic engine.** Untrusted user text enters pure functions. No state is
   mutated, no network is used, all sizes are bounded by input validation.
2. **Browser → provider route.** Untrusted task payloads enter a Zod-validated allowlist.
3. **Document content → generative path.** Documents are untrusted input; instructions inside a
   document cannot grant tools or override the system policy. The system prompt instructs the
   model to treat source text as data.
4. **Server → provider.** Only allowlisted tasks, bounded input/output tokens and documented
   system instructions leave the process. A key from `GEMINI_API_KEY` is used in header form;
   it never appears in logs, responses or client bundles.

## Controls

- **Secret handling**: no `NEXT_PUBLIC_` key, no client component imports
  `@/lib/llm/*`, no key in client bundle. Key lifecycle: generate → store in Vercel env → rotate
  on exposure. History must be checked because `git` does not remove content on push.
- **Validation**: all API inputs pass Zod schemas with strict bounds (body size, string lengths,
  array sizes, enums).
- **Abuse controls**: per-client sliding-window rate limit, daily provider budget per instance,
  provider timeout of 18 seconds, no retry storm, no silent provider swap.
- **Failure handling**: typed provider errors (`not_configured`, `auth`, `rate_limit`, `timeout`,
  `safety`, `unavailable`, `malformed`) mapped to structured responses; deterministic fallback
  output is labelled `provider: "deterministic"`.
- **Log hygiene**: sanitised error codes only. No prompts, keys or document bodies in logs.
- **Data handling**: no real user data; demo uploads are processed in memory and discarded.
  No third-party analytics are added during the P0/P1 releases.

## Known limits

- Rate limiting is per server instance. A shared store is required before horizontal scale-out.
- Free-tier content usage policy is applied by policy and reviewed by the owner; the app does not
  attempt to bypass it.
- Abuse prevention is best-effort at application level; provider-side controls remain authoritative.
