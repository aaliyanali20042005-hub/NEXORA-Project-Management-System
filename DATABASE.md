# Database

PGlite provides PostgreSQL in one Node process. `database/migrations/001.sql` defines UUID primary keys, foreign keys, composite memberships, and indexes. Run `npm start` or `npm run dev` to apply the current idempotent schema.

Users have password hashes and active/platform-admin flags. Workspaces link to users through a role-bearing membership table. Project, task, milestone, comment, file, time, and payment records share a workspace-scoped records table. The record kind and parent ID capture hierarchy, while validated JSONB stores kind-specific attributes. Project progress is derived from task state. Other tables track favorites, activity, notifications, invitation tokens, sessions, local recovery and unsent email drafts.

Session, invitation, and recovery token lookups use hashes. The invitation outbox retains the original code so an administrator can manually deliver it. A partial unique index enforces one running timer per account. Back up the local data directory with the application stopped.

