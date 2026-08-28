# Reference screen map

The files under `public/` are the authoritative visual references.

| Reference | Role | Route | Feature | Screen | Status |
| --- | --- | --- | --- | --- | --- |
| client/advisor sign-in | Public | `/sign-in` | Authentication | `SignInScreen` | Implemented |
| welcome-back | Client | `/client/home` | Client portal | `ClientHomeScreen` | Implemented |
| my-details | Client | `/client/details` | Client portal | `ClientDetailsScreen` | Implemented |
| my policies / policy details | Client | `/client/policies`, `/client/policies/:policyId` | Policies | `PoliciesScreen`, `PolicyDetailsScreen` | Implemented |
| my claim / claim details | Client | `/client/claims`, `/client/claims/:claimId` | Tracking | `ClaimsScreen`, `ClaimDetailsScreen` | Implemented |
| new claim policy through submit | Both | `/:role/claims/register/:step` | Registration | Shared registration step screens | Implemented |
| claim-submitted | Both | `/:role/claims/register/submitted` | Registration | `ClaimSubmittedScreen` | Implemented |
| documents / upload / uploaded | Client | Claim document routes | Documents | Document screens | Implemented |
| contacts / action required | Client | Claim contact/action routes | Tracking | Contact and action screens | Implemented |
| decision / repair / completed | Client | Claim lifecycle routes | Tracking | Lifecycle screens | Implemented |
| dispute through external complaints | Client | Claim review routes | Reviews | Review screens | Implemented |
| messages and notification / conversation | Both | Role message routes | Communications | Communication screens | Implemented |
| help-and-support | Client | `/client/help` | Help | `HelpScreen` | Implemented |
| profile-and-account | Client | `/client/profile` | Account | `ProfileScreen` | Implemented |
| advisor workspace | Advisor | `/advisor/home` | Advisor portal | `AdvisorHomeScreen` | Implemented |
| find client / client overview | Advisor | Advisor client routes | Advisor clients | Client screens | Implemented |
| assigned claims / claim workspace | Advisor | Advisor claim routes | Advisor claims | Workspace screens | Implemented |
| request information / sent | Advisor | Information-request routes | Information requests | Request screens | Implemented |
