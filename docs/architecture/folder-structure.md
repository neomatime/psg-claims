# Frontend folder structure

## Why feature-based

PSG Claims is organised around user-facing capabilities so a developer can change a vertical slice without searching through global `pages`, `components`, or `store` folders. Only implemented capabilities have directories.

## Responsibilities and dependency direction

Dependencies flow `app → features → entities → shared`. `app` owns bootstrap, providers, layouts, guards, and central routes. `features` owns business screens, route adapters, validation, state, and feature tests. `entities` contains framework-independent domain types. `shared` contains domain-neutral UI and utilities. Features expose intentional public APIs through local `index.ts` files; app code does not import feature internals.

Static brand files belong in `src/assets`, tokens and global styles in `src/styles`, typed base data in `src/mocks/fixtures`, shared testing support in `src/test`, browser journeys in `e2e`, and architecture/design decisions in `docs`.

## Role separation and shared registration

Client and advisor portals own only their role-specific entry experience. Both central routes render the same `ClaimRegistrationRoute`, provider, screen, validation, configuration, and persistence. They supply a `ClaimRegistrationContext` containing actor role, client, optional policy, and initiating user. This permits contextual wording and destinations without copying business logic.

## State and mock ownership

Authentication state belongs to authentication. Registration drafts and local-storage persistence belong to claim registration. Application-wide state is deliberately absent until a proven cross-feature need exists. Typed fixtures are reusable base entities; future scenario composition belongs under `src/mocks/scenarios` when a scenario is first implemented.

## Testing placement

Feature unit/component tests sit beside their feature. Cross-feature integration helpers and tests belong in `src/test`. Complete browser journeys belong in `e2e`.

## Add a feature

1. Define or extend an entity.
2. Create the feature directory and its thin route adapter and screen.
3. Add only necessary components, validation, state, typed mocks, and tests.
4. Export the minimal public API from `index.ts`.
5. Register the route in `AppRouter.tsx`.
6. Update the reference screen map.

## Add a registration step

Add the step's route, screen, form, schema, and colocated test under `features/claims/registration`; update `registration-steps.ts`, registration draft/state/persistence, review composition, client and advisor integration coverage, and both E2E journeys. A role-only step requires a genuine process difference and must still be implemented through the shared registration module.
