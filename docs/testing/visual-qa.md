# Visual QA

Visual checks use the supplied portrait mock-ups as the reference and a 390 × 844 browser viewport. The application shell is also exercised at 320px to check minimum-width overflow.

Verified primary captures:

- `screenshots/client-home.png`
- `screenshots/client-registration.png`
- `screenshots/client-claim-details.png`
- `screenshots/advisor-home.png`
- `screenshots/advisor-claim-workspace.png`

The checks cover the compact gradient header, official supplied logo, Calibri typography, off-white page, pale-blue motif, bordered cards, button hierarchy, status treatments, horizontal stage tracker, information density, touch targets, and mobile containment.

Playwright also covers shared client/advisor registration entry, full client registration and submission, document response, tracking, dispute/review routes, advisor information requests, messaging, keyboard focus, console errors, and horizontal overflow.
