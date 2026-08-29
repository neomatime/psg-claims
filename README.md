# PSG Claims frontend

A frontend-only claims registration and tracking application for clients and advisors. It uses React, TypeScript, Vite, React Router, Vitest, Testing Library, and Playwright.

## Commands

```sh
npm install
npm run dev
npm run typecheck
npm run lint
npm test
npm run test:e2e
```

Architecture is documented in [`docs/architecture/folder-structure.md`](docs/architecture/folder-structure.md).

## Google Places configuration

Incident-location autocomplete uses the Google Maps JavaScript API Places library. Manual address entry remains available when Google is unavailable or not configured.

Copy `.env.example` to `.env.local` and set:

```env
VITE_GOOGLE_MAPS_API_KEY=your_browser_key
VITE_GOOGLE_PLACES_COUNTRY=ZA
VITE_GOOGLE_PLACES_LANGUAGE=en-ZA
VITE_GOOGLE_PLACES_REGION=ZA
```

In Google Cloud:

1. Enable billing, Maps JavaScript API, Places API (New), and Geocoding API.
2. Create separate browser keys for development and production.
3. Restrict each key to authorised HTTP referrers such as `http://127.0.0.1:4173/*` and the production Vercel domain.
4. Restrict the key to Maps JavaScript API, Places API (New), and Geocoding API only.
5. Apply appropriate quota and budget alerts.

The Vite key is intentionally a browser-visible key and must be protected by referrer and API restrictions. Never put an unrestricted or server-side credential in a `VITE_` variable. See Google’s official [Maps JavaScript setup](https://developers.google.com/maps/documentation/javascript/get-api-key) and [Place Autocomplete Data API](https://developers.google.com/maps/documentation/javascript/place-autocomplete-data) guidance.
