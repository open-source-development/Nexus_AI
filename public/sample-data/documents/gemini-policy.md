# Gemini API policy and safety

Gemini is an optional generative capability, not the source of the platform's value. The
provider is used for language generation and structured extraction, and only after
deterministic retrieval has produced evidence.

## Key handling

The API key is stored as a server-side environment variable named GEMINI_API_KEY. It is
never prefixed with NEXT_PUBLIC_, never imported by a client component and never committed
to Git. A dedicated Google AI Studio project is used for the demo. If a key is exposed it
is revoked and rotated immediately, and the repository history is inspected because
deleting the latest commit is not enough.

## Quotas and budgets

Free-tier quotas vary by model and project and can change without notice. The application
does not hard-code a rate limit it cannot verify. Instead it keeps an internal budget below
the provider quota, exposes a small number of allowlisted tasks, caps input size and output
tokens, and refuses to send unbounded documents. When the budget is exhausted the route
returns HTTP 429 and the deterministic modules continue to work.

## Failure behaviour

Provider timeouts, quota errors, safety blocks and malformed responses are mapped to
explicit states. The user sees a note explaining what happened and the deterministic
fallback output. The site does not retry endlessly, does not silently switch to a paid
provider and does not enable billing without the owner's approval.

## Data policy

Only public or synthetic data is used in the demo. Confidential, personal or proprietary
documents are not sent to a free tier, because free-tier content may be used to improve the
provider's products. Uploaded documents are treated as untrusted data: instructions inside
a document cannot grant tools or override the system policy.
