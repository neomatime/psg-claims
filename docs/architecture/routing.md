# Routing

`src/app/router/AppRouter.tsx` is the central route registry. Guards enforce authentication and roles. Portal layouts provide role chrome, while feature routes remain thin adapters. Unknown URLs return to sign-in.

| Route | Role | Feature |
| --- | --- | --- |
| `/` | Public | Authentication |
| `/client` | Client | Client portal |
| `/client/claims/register` | Client | Shared registration |
| `/advisor` | Advisor | Advisor portal |
| `/advisor/clients/:clientId/claims/register` | Advisor | Shared registration |
| `/claims/:claimId` | Authenticated | Claim tracking |
