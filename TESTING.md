# Verification

- `npm run lint` passed.
- `npm run build` produced the React production bundle.
- `npm test` passed the PostgreSQL integration flow for validation, registration, duplicate handling, login, workspace isolation, invitations, role enforcement, creates and updates, soft deletion and restoration, search, private files, time transitions, simulated checkout and logout.
- Headless Microsoft Edge passed registration, creation of a workspace, project and task, Kanban status selection, global search, theme switching, mobile navigation and logout. Dashboard overflow checks passed at 320, 375, 390, 430, 768, 1024, 1280, 1440 and 1920 px.
- [Desktop capture](screenshots/dashboard-desktop.png) and [mobile capture](screenshots/dashboard-mobile.png) show browser-created test records.
- The public homepage was checked at 320, 390, 768 and 1440 px. The Edge workflow exercised sample task status changes, live completion totals, schedule view, reset and the invitation FAQ. See the [desktop homepage](screenshots/home-1440.png) and [mobile homepage](screenshots/home-390.png).
- The expanded API checks verify subtask persistence, cycle rejection, atomic rejection of mixed-workspace bulk updates, completion/archive/restore, and removing a member while reassigning their tasks. Edge verifies the white default, subtask creation, and bulk archive followed by restore.

The browser test uses a disposable PostgreSQL store and the local production build. Run `node tests/browser.mjs` with Playwright available or point `NEXORA_PLAYWRIGHT` to an existing Playwright module. Edge must be installed. Physical mobile, cross-browser and Lighthouse testing remain unverified. Native drag gestures and complete accessibility conformance were outside the automated checks.

