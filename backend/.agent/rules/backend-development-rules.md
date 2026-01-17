---
trigger: always_on
---

# Backend Project Rules

These rules define the mandatory engineering standards for this backend codebase.

---

## 1. Architecture Patterns

- **Layered Architecture**: Controller -> Service -> Repository -> Database (Prisma).
- **Controllers**: Handle HTTP requests, validation (Zod), and response formatting. No business logic.
- **Services**: Contain all business logic and orchestrate repositories.
- **Repositories**: Direct database access using Prisma. No business logic.
- **Config**: All environment variables must be accessed via `src/config/env.ts`.

---

## 2. Validation & Error Handling

- **Zod**: Use Zod schemas for all request body validation in Controllers.
- **Centralized Error Handling**: Use `AppError` and the global `errorHandler` middleware.
- **Try/Catch**: Controllers must wrap logic in try/catch blocks and pass errors to `next(error)`.

---

## 3. Type Safety

- **Strict Types**: Avoid `any`. Define interfaces/types for all data structures.
- **Prisma**: Use generated Prisma types for database entities.

---

## 4. Dependencies

- **AI**: Use `AiService` for all LLM interactions.
- **Auth**: use `AuthService` for all user logic. 

---

## 5. File Structure

src/
├── controllers/
├── services/
├── repositories/
├── routes/
├── middleware/
├── config/
├── utils/

---

These rules must be followed for all new backend code.
