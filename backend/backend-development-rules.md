# Enterprise Backend Development Rules

These rules define the **mandatory** engineering standards for the backend codebase.
They are designed to ensure **scalability, maintainability, security, and observability** at a corporate level.

---

## 1. Core Principles

- **Separation of Concerns**: Strict adherence to `Controller -> Service -> Repository` layers.
- **Single Responsibility**: Each class/function must have exactly one reason to change.
- **Explicit over Implicit**: No magic numbers, hidden side effects, or "any" types.
- **Secure by Default**: All inputs are validated; all outputs are sanitized.

---

## 2. Architecture Layers

### 2.1. Interface Layer (Controllers)
- **Role**: Handle HTTP requests, parse DTOs, call Services, return standardized responses.
- **Rules**:
  - **NO** business logic.
  - **NO** direct database access (Prisma).
  - Must validate inputs using schemas (Zod/Store inputs).
  - Example: `AuthController` calls `AuthService`.

### 2.2. Service Layer (Business Logic)
- **Role**: Execute business rules, orchestrate data flow, handle exceptions.
- **Rules**:
  - Must be **Classes** (instantiated).
  - Should accept dependencies (Repositories) via constructor (Dependency Injection).
  - **NO** direct knowledge of HTTP (req/res objects).

### 2.3. Data Access Layer (Repositories)
- **Role**: Abstract the database implementation (Prisma).
- **Rules**:
  - Handle all DB queries (find, create, update, delete).
  - Return clean domain objects or typed results, not raw DB cursors.
  - **Constraint**: Services *must* call Repositories, never `prisma` directly.

---

## 3. Data Transfer & Validation (DTOs)

- **Input Validation**: All API inputs (Body, Query, Params) MUST be validated against a strict schema (Zod recommended).
- **Data Transfer Objects (DTOs)**: Use explicitly typed interfaces/classes for moving data between layers.
- **Sanitization**: Strip unknown fields from inputs (`strict` mode).

---

## 4. Error Handling & logging

- **Structured Logging**: Use a logger (e.g., Winston/Pino) instead of `console.log`.
  - Format: JSON.
  - Levels: `info`, `warn`, `error`, `debug`.
- **Global Exception Filter**: All errors must be caught by a global middleware.
- **Operational vs. Programmer Errors**:
  - Handle expected errors (400 Bad Request, 404 Not Found) gracefully.
  - Crash/alert on unexpected system errors.
- **Standard Error Response**:
  ```json
  {
    "success": false,
    "error": {
      "code": "RESOURCE_NOT_FOUND",
      "message": "User with ID 123 not found",
      "details": { ... } // Optional validation errors
    }
  }
  ```

---

## 5. Security Standards

- **Authentication**: JWTs must be signed with strong secrets and have expiration.
- **Authorization**: Role-Based Access Control (RBAC) enforced via middleware.
- **Rate Limiting**: specific limits per IP/User to prevent abuse.
- **Headers**: Helmet.js must be active to set secure HTTP headers.
- **Secrets**: NEVER commit secrets. Use strict `.env` validation on startup.

---

## 6. Testing Strategy

- **Unit Tests**: Required for all Services and Utils. Mock dependencies (Repositories).
- **Integration Tests**: Required for all API endpoints. Test the full flow (Controller -> DB).
- **Coverage**: Minimum 80% code coverage enforced.

---

## 7. Scalability & Performance

### 7.1. Caching

- **Cache Strategy**: Use Redis or database caching for expensive queries (e.g., AI/LLM calls, complex aggregations).
- **Response Parity**: Cached responses MUST have the exact same structure and fields as the original source response. Never return partial or differently-shaped data from cache.
  - Store ALL fields returned by the original source (e.g., AI model).
  - When returning from cache, map fields to match the original response contract.
- **Cache Keys**: Use deterministic, collision-resistant keys (e.g., SHA-256 hash of inputs + userId).
- **Invalidation**: Define clear invalidation strategies (TTL, manual purge on update).
- **Type Safety**: Ensure cached data types match expected Prisma/TypeScript types. Regenerate Prisma client after schema changes.

### 7.2. Pagination
- **Mandatory**: Required for all list endpoints.
- **Cursor-based**: Preferred for large datasets to avoid offset issues.

### 7.3. Database Indexing
- Ensure all frequently queried fields are indexed.

### 7.4. Async Processing
- Offload heavy tasks (emails, scraping, AI calls) to a background queue (BullMQ/RabbitMQ).

---

## 8. Code Style & Tooling

- **Linter**: ESLint with strict TypeScript config.
- **Formatter**: Prettier.
- **Module Format**: ES Modules only.
  - **NEVER** use `require()` - always use ES `import`.
  - All imports must include `.js` extension (e.g., `import { Service } from './service.js'`).
  - Dynamic imports: Use `await import()` instead of `require()`.
- **Imports**: Logical grouping (External -> Internal -> Relative).
- **Naming**:
  - Files: `kebab-case.ts` (e.g., `user.controller.ts`)
  - Classes: `PascalCase` (e.g., `UserController`)
  - Variables/Functions: `camelCase`

---

## 9. API Documentation

- **OpenAPI/Swagger**: All endpoints must be documented with request/response schemas.
- **Versioning**: API must be versioned (e.g., `/api/v1/...`).

---

## Enforcement
- **Code Reviews**: automated checks + peer review.
- **CI Pipelines**: Block merge if tests fail or lint errors exist.

This document serves as the "Constitution" for the backend. Violations are technical debt and must be rejected.
