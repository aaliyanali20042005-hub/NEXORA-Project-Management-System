# API documentation

All paths are relative to `/api`. Request and response payloads use JSON except file downloads. Use the same-origin browser session cookie. Error responses contain an `error` string.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | /health | Database readiness |
| POST | /auth/register, /auth/login, /auth/logout | Session lifecycle |
| GET | /auth/me | Restore current user |
| POST | /auth/password, /auth/forgot, /auth/reset | Change password and local recovery |
| PATCH | /settings/profile | Name and avatar |
| GET, POST | /workspaces | List and create workspaces |
| PATCH, DELETE | /workspaces/:workspaceId | Edit or delete an administered workspace |
| POST | /invitations/accept | Redeem an email-bound code |
| GET, PATCH, DELETE | /workspaces/:workspaceId/members[/:id] | Membership and role management |
| POST | /workspaces/:workspaceId/invitations | Generate expiring invitation |
| GET | /workspaces/:workspaceId/outbox | Unsent workspace drafts |
| GET, POST | /workspaces/:workspaceId/records | Filtered lists and creation |
| GET, PATCH | /workspaces/:workspaceId/records/:id | Read or edit a record |
| POST | /workspaces/:workspaceId/records/:id/action | Archive, restore, trash, duplicate, favorite and timer transitions |
| GET | /workspaces/:workspaceId/files/:id | Authorized download |
| GET | /workspaces/:workspaceId/dashboard | Scoped records and activity |
| GET, POST | /workspaces/:workspaceId/notifications[/read] | Read inbox and mark notices |
| GET, PATCH | /admin[/:id] | Platform counts and account activation |

Create records with `{kind, parent, body}`. Update with `{body}`. List parameters include kind, mode, search, status, priority, parent, assignee, sort, page and limit. Errors include 400 validation, 401 missing or expired session, 403 authorization, 404 missing records and 409 conflicts.

