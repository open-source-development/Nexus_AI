# 0003 — Jest + ts-jest instead of Vitest

Date: 2026-10-26

Status: Accepted

Context: The unit suite must run on the development machine used for this project. That machine
enforces an application-control policy that blocks native `.node` binaries (the Windows
Application Control error `ERR_DLOPEN_FAILED`).

Evidence: Vitest 5 failed at startup with `Cannot find native binding … @rolldown/binding-wasm32-wasi`;
Vitest 3 failed with `An Application Control policy has blocked this file … rollup.win32-x64-msvc.node`.

Options considered:

1. Vitest with a WASM fallback — could not be made to start reliably.
2. Node's built-in test runner plus a TypeScript build — requires rewriting every assertion to
   `node:assert` and resolving the `@/` path alias at runtime.
3. Jest with `ts-jest` — both packages are pure JavaScript; the transform uses the TypeScript
   compiler that is already a dependency.

Decision: Option 3.

Consequences:

- The suite runs on locked-down Windows machines and on Linux CI without extra native packages.
- The assertion API is Jest's rather than Vitest's; the two are close enough that migration back
  is cheap if the blocking policy is ever lifted.
- `jest.config.js` maps `@/*` to the repository root and uses `tsconfig.test.json` (CommonJS) for
  the transform.
