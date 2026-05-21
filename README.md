# BFF Auth Demo

A minimal, runnable demo of the Backend-for-Frontend (BFF) authentication
pattern described in [`BFF_AUTH_REPORT.md`](./BFF_AUTH_REPORT.md).

The browser never sees the access token. Next.js holds it in an `httpOnly`
cookie and proxies same-origin `/api/v1/*` requests to a separate upstream
API, attaching `Authorization: Bearer <token>` server-side.

## Run it

Two processes — the mock upstream backend, and Next.js.

```bash
# terminal 1 — fake backend on :4000
pnpm mock

# terminal 2 — Next.js BFF on :3000
pnpm dev
```

`.env.local` already points `API_URL` at the mock backend.

Open <http://localhost:3000>, then:

1. **Login** with `student@demo.dev` / `demo1234`.
2. On the **dashboard**, the user payload is fetched via the BFF
   (`GET /api/v1/user` → server proxy → `GET <API_URL>/user` with Bearer).
3. Click **Inspect client-side storage** — `document.cookie` and
   `localStorage` are both empty of the token. It only exists inside the
   httpOnly cookie.
4. **Change role** uses the special-case route `PATCH /api/v1/user/type`,
   which inspects the upstream response and updates the `userRole` cookie
   server-side.
5. **Sign out** calls `/api/v1/auth/logout` (cookie still attached to
   authenticate upstream), then the `logoutAction` server action clears the
   cookies.

## What's in the demo

Mapped 1:1 to the report:

| Report section | File |
|---|---|
| §2 Cookie layout | [`lib/auth/cookies.ts`](./lib/auth/cookies.ts) |
| §3 Login server action | [`app/_actions/auth/login.ts`](./app/_actions/auth/login.ts) |
| §4 Client axios + server proxy | [`lib/api/client.ts`](./lib/api/client.ts), [`lib/api/forward.ts`](./lib/api/forward.ts) |
| §4 Thin proxy route | [`app/api/v1/user/route.ts`](./app/api/v1/user/route.ts) |
| §5 Role cookie side effect | [`app/api/v1/user/type/route.ts`](./app/api/v1/user/type/route.ts) |
| §6 Logout flow | [`app/_actions/auth/logout.ts`](./app/_actions/auth/logout.ts), [`app/api/v1/auth/logout/route.ts`](./app/api/v1/auth/logout/route.ts) |

## What's intentionally not in the demo

The report calls these out as gaps — they're left out here for the same
reason:

- No refresh-token flow (the `refreshToken` cookie is written when
  `rememberMe=true` but never consumed).
- No CSRF token on state-changing routes.
- No `middleware.ts` route guard.
- No Google sign-in.
