# Security

NEXORA hashes passwords with bcrypt and issues expiring opaque sessions in HttpOnly, SameSite cookies. Production cookies require HTTPS. The database stores session token hashes. Logout revokes one session. Password updates and platform account deactivation revoke the account's sessions.

The API validates input using Zod and parameterized PostgreSQL queries. Workspace membership and role checks precede resource access. Record parents and assignees must be in the same workspace. Files are returned as attachments after permission checks. Uploads have size limits and basic content signature checks. Authentication endpoints are rate-limited. Helmet sets security headers and mutating API requests check an Origin header when present.

The DOCX and XLSX upload check verifies the ZIP container signature. Container internals and malware scanning remain outside the implementation. Local password recovery is designed for the installation operator. Never copy a live data directory, session cookies, or an `.env` file into a public repository.

