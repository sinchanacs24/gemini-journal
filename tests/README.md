# Tests

Two layers, run separately.

## Unit and integration — `npm test`

Lives in [`backend/tests`](../backend/tests). 59 tests over the real Express app, using
an in-memory store with the same uid-scoped shape as Firestore, so routes and middleware
are genuinely exercised without needing an emulator.

| File | Covers |
|---|---|
| `isolation.test.ts` | 12 cross-user tests — the security-critical suite |
| `auth.test.ts` | protected routes reject missing, malformed and invalid tokens |
| `crud.test.ts` | journal CRUD, search, filters, multi-turn conversations, goals |
| `insights.test.ts` | streaks, theme ranking, action items, ranges, zeros for new accounts |
| `gemini.test.ts` | summary validation against malformed and hostile model output |
| `secrets.test.ts` | production refuses env-var keys; boot-time config checks |
| `rateLimit.test.ts` | per-user limits and body size caps |

The isolation suite is the one that matters most. It creates User A with an entry, a
conversation and a goal, then has User B try to reach each one by document id, by listing,
by search, by sending `uid` in the body, and by sending `uid` in the query string. Every
attempt must fail, and A's data must be unchanged afterwards.

## Project verification — `npm run verify`

[`verify-project.mjs`](./verify-project.mjs) makes the checks a unit test cannot: that no
external image host is referenced, no credential is committed, `.env` is gitignored, the
Gemini key never appears in frontend code, every asset import resolves, every sidebar link
has a route, the Firestore rules contain both an ownership check and a catch-all deny, and
the container reads `process.env.PORT`. It exits non-zero on failure, so it works as a CI
gate or a pre-commit hook.

## What is not covered here

The Firestore rules are enforced by Firebase, not by these tests — `verify-project.mjs`
only confirms the rules contain the right clauses. To test their behaviour, start the
emulator from `firebase/` and use `@firebase/rules-unit-testing`:

```bash
cd firebase && firebase emulators:start
```

Ports are already configured in `firebase.json` (auth 9099, Firestore 8081, UI 4000).
