# Architecture decisions

- Keep chef-dashboard guidance and completion calculations client-side from already loaded records; this preserves business logic and backend contracts.
- Build dashboard UX from focused reusable presentation components; this keeps empty states, profile sections, progress, and selectors visually consistent.
- Derive Extra dashboard guidance and completion only from records already loaded by the existing screen; this prevents presentation work from changing backend contracts.