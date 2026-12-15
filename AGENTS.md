# Project Instructions – Alshrouq School

## Project Overview

Angular frontend for the Alshrouq School management system, talking to an existing .NET API.
The UI is Arabic and RTL. The backend is already built and deployed separately; this repository consumes it.

## Commands

```bash
npm install       # install dependencies
npm start         # ng serve with proxy.conf.json (http://localhost:4200)
npm run build     # production build
```

Always run the project with `npm start`, not `ng serve` on its own, because the dev proxy is only loaded through the npm script configuration.

## Environment and API Access

- Dev runs on `http://localhost:4200` with `proxy.conf.json` forwarding `/api` to `https://localhost:7102`.
- `environment.apiUrl` is always `"/api"` in every environment. Never hardcode the API host or port in code.
- Production is same-origin as well: a Cloudflare Pages Function proxies `/api/*` to the API host. Never add a full absolute API URL anywhere.
- Because every environment is same-origin, CORS must never be needed. If a request is cross-origin, that is a bug, not something to work around.

## Authentication

- The JWT lives in an `HttpOnly`, `Secure` cookie named `access_token`. JavaScript cannot and must not read it.
- Never use `localStorage` or `sessionStorage` for tokens or user data.
- Never send an `Authorization: Bearer` header.
- Never decode the JWT in the frontend.
- The only client-side persistence allowed is the non-secret session hint flag (`isLoggedIn`), used to decide whether to call `CurrentUser` on startup.
- All requests go through the same-origin proxy, so cookies are sent automatically. Do not add `withCredentials` per call.

## Mandatory Backend Compatibility

The file `Backend-Specification.md` is the authoritative reference for the existing backend architecture, APIs, data models, business rules, authentication, authorization, and system behavior.

### Mandatory Rules

1. Before implementing any feature or making changes, inspect the relevant sections of `Backend-Specification.md`.

2. All implementations must remain fully compatible with the documented backend.

3. Never invent API endpoints, request payloads, response structures, DTOs, entity properties, enums, or business rules.

4. Never assume that a backend capability exists without verifying it against the specification or the actual backend source code.

5. When implementing frontend features, use the exact API contracts, HTTP methods, routes, authentication requirements, and data structures defined by the backend.

6. Do not modify existing API contracts or backend behavior unless explicitly requested.

7. Preserve the existing architecture, naming conventions, coding standards, and implementation patterns.

8. If a requested feature conflicts with the backend specification, do not silently work around the conflict. Explain the conflict and propose a compatible solution before implementing it.

9. If the specification does not provide enough information, inspect the existing backend source code. If the information is still unavailable, clearly identify the missing requirements instead of guessing.

10. Treat the backend specification and the actual backend implementation as the primary sources of truth. Do not introduce incompatible assumptions.

## Data Model Rules

- A `Media` belongs to at most one `Post`. The `PostMedia` join table exists by design and is not redundant.
- Do not convert the Media/Post relationship into many-to-many, and do not remove the join table.
- Uploading media returns a `Media` id. That id is what gets passed in `mediaIds` when creating or updating a post.
- `Gallery` media is created by the upload itself. Do not create a second `Gallery` record afterwards.

## Secrets

Never put connection strings, JWT keys, passwords, API keys, or any credential in source code, `appsettings.json`, commit history, or chat messages. Use user secrets locally and environment variables on the server.

## Before Every Implementation

- Identify the relevant backend requirements.
- Verify the required endpoints and DTOs.
- Check authentication and authorization requirements.
- Verify request and response contracts.
- Ensure the proposed implementation does not violate existing backend rules.

## Final Verification

After implementation, verify that all changes are compatible with the backend specification and report any missing backend capabilities or unresolved integration issues.
