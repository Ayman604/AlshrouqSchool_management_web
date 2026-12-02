# Project Instructions – Alshrouq School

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

### Before Every Implementation

- Identify the relevant backend requirements.
- Verify the required endpoints and DTOs.
- Check authentication and authorization requirements.
- Verify request and response contracts.
- Ensure the proposed implementation does not violate existing backend rules.

### Final Verification

After implementation, verify that all changes are compatible with the backend specification and report any missing backend capabilities or unresolved integration issues.