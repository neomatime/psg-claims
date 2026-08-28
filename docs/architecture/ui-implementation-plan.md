# UI implementation plan

The supplied portrait mock-ups are authoritative. The implementation retains React, TypeScript, Vite, React Router, Vitest, Testing Library, and Playwright.

## Delivery order

1. Expand the shared design system: compact authenticated header, page motif, cards, status and stage components, forms, feedback, modal, timeline, and security footer.
2. Centralise typed prototype data and local persistence for registration, unread state, messages, information requests, and submitted claims.
3. Register role-guarded client and advisor routes with thin route components and feature-owned screens.
4. Replace the one-page registration prototype with one shared six-step engine used by both roles.
5. Verify 320/390/430px layouts and the primary client/advisor journeys.

No backend or infrastructure work is in scope.
