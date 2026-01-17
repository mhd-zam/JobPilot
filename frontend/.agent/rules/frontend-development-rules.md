---
trigger: always_on
---

# Frontend Project Rules

These rules define the mandatory engineering standards for this frontend codebase.
They exist to ensure scalability, maintainability, performance, and consistency.

---

## 1. Rule Scope

- These rules apply to all new code
- These rules apply to any file that is modified
- Existing untouched code is allowed until refactored
- Any new feature must strictly follow these rules

---

## 2. Component Architecture

- All UI MUST be built using reusable components
- Do NOT duplicate JSX or business logic
- Shared UI or logic MUST be abstracted
- Pages must only compose components, not contain business logic
- Prefer small, focused components over large ones

---

## 3. Folder Structure

src/
├── components/   # Reusable UI components
├── pages/        # Page-level composition only
├── services/     # API calls and external services
├── utils/        # Helpers and shared utilities
├── hooks/        # Custom React hooks
├── config/       # App-level configuration

- Do NOT introduce new folders without justification
- API logic must never exist inside components or pages

---

## 4. Environment Variables & Configuration

- All base URLs, API endpoints, and environment-specific values MUST be stored in .env
- NEVER hardcode URLs, keys, or environment values
- Access environment variables via a central config file

Example:

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

---

## 5. Reusability Rules

- If a UI pattern or logic appears more than once, it MUST be abstracted
- Components MUST accept props instead of hardcoded values
- Avoid tightly coupled components
- Write components to be reusable across features

---

## 6. Performance & Optimization

- Avoid unnecessary re-renders
- Use useMemo and useCallback where appropriate
- Avoid heavy computations inside JSX
- Lazy-load large or infrequently used components
- Keep render functions lightweight

---

## 7. Code Quality Standards

- Code must be clean, readable, and maintainable
- No unused variables, imports, or commented-out code
- Follow consistent naming conventions
- Prefer functional components and React hooks
- Keep files focused on a single responsibility

---

## 8. UI Design Standards

- **Cards & Containers**: Use subtle borders (`border-border/50`) instead of box shadows for elevation. NEVER use `shadow-sm`, `shadow-md`, or `shadow-lg` on cards.
- **Skeletons**: Use `bg-border` for skeleton loading states to ensure visibility in both light and dark modes.
- **Buttons**: Use `shadow-none` on all buttons to maintain flat design consistency.
- **Consistency**: All cards should use `rounded-xl` for consistent corner radius.

---

## 9. Strictly Forbidden

- Hardcoded API base URLs or environment values
- Copy-paste code across components
- Business logic inside JSX
- Over-engineering without clear justification
- Introducing new patterns without team agreement
- Box shadows on cards (use borders instead)

---

## 9. AI & Tooling Expectations

- AI-generated code must follow all rules in this document
- Generated code must be production-ready and optimized
- If a requirement is unclear, clarification must be requested before implementation

---

## 10. Enforcement Policy

- Any PR that violates these rules must be fixed before merging
- Reviewers are expected to enforce these rules strictly
- Technical debt should not increase over time

---

These rules override personal preferences and must be followed at all times.
