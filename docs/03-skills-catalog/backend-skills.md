# Backend Skills

The Backend domain houses skills governing server architecture, typed API routing, request validation, caching layers, and server-side language conventions.

---

## Standalone Backend Skills

| Skill                      | Owner | Command                   | Purpose                                                                                      |
| -------------------------- | ----- | ------------------------- | -------------------------------------------------------------------------------------------- |
| **create-api-endpoint** | Gimli | `/create-api-endpoint` | Scaffolds typed backend endpoints (Next.js App Router, Express, NestJS) with Zod validation. |
| **backend-guide**    | Gimli | `/backend-guide`    | Implements domain logic, services, and repository layers adhering to clean API design.       |
| **caching-guide**     | Gimli | `/caching-guide`     | Implements Redis, in-memory caching, HTTP caching headers, and invalidation strategies.      |
| **laravel-guide**     | Gimli | `/laravel-guide`     | Enforces Laravel conventions, Eloquent models, form requests, and service providers.         |
| **php-guide**         | Gimli | `/php-guide`         | Enforces modern PHP 8+ standards, strict typing, and Composer dependency management.         |
| **python-guide**      | Gimli | `/python-guide`      | Enforces Python typing, FastAPI patterns, Pydantic schemas, and virtual environment hygiene. |

---

## Key Backend Principles

1. **Parse, Don't Validate**: All request payloads must pass through schema parsers (like Zod or Pydantic) at the route boundary before business logic runs.
2. **Predictable Errors**: Internal database errors or stack traces must never leak to API clients. Use typed domain error objects with appropriate HTTP status codes.
3. **Idempotent Handlers**: State-changing endpoints (PUT, DELETE) must produce deterministic results regardless of retry frequency.

## More Skills

| Skill | Command | Purpose |
| --- | --- | --- |
| **handle-webhooks** | `/handle-webhooks` | Verify signatures and process each event once. |
| **integrate-payments** | `/integrate-payments` | Server side prices and access from verified events. |
