# NEXORA Project Management System

Devixo Solutions Task 04. NEXORA brings project planning, task ownership, deadlines, collaboration, and progress reporting into a shared workspace.

## Run on Windows CMD

```cmd
cd /d "C:\Users\User\Desktop\Intership week 1 task\nexora"
npm ci
npm run dev
```

Open http://localhost:5180 and create an account. Workspace creation grants admin access for that workspace. The production build can run locally with `npm run build` followed by `npm start` at http://localhost:5080.

React and Vite serve the interface. Express exposes same-origin JSON APIs. PGlite runs PostgreSQL locally inside Node and persists records under `.data`. No database service or paid account is required. SQL migrations run at startup.

The first run starts with an empty database. [Installation](INSTALLATION.md) covers optional development fixtures, platform administrator setup, and local password recovery.

The public homepage explains the release workflow, workspace roles, reporting and contact-free demo billing. Its sample board, schedule, and progress views share editable sample task state in the browser. Real project records are created after sign-in.

[Feature checklist](FEATURES.md) · [User manual](USER_MANUAL.md) · [API](API_DOCUMENTATION.md) · [Database](DATABASE.md) · [Security](SECURITY.md) · [Tests](TESTING.md) · [Deployment](DEPLOYMENT.md) · [Diagrams](DIAGRAMS.md) · [Project report](PROJECT_REPORT.md) · [Viva](VIVA_PREPARATION.md)

