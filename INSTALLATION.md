# Installation

Use Node.js 22 or later and npm. In CMD, run `npm ci` then `npm run dev`. The API listens on port 5080 and Vite on 5180. Sign up from the landing page. Close the development process before using a script that opens the same PGlite directory.

## Configure environment

Copy `.env.example` to `.env` if you need overrides. `DATA_DIR` defaults to `.data`. For development with a custom frontend address, set `APP_ORIGIN` to its exact origin. For the production build served by Express on localhost, omit `APP_ORIGIN` or set it to the exact production origin.

## Administrator and fixtures

Set `SUPER_ADMIN_EMAIL` and `SUPER_ADMIN_PASSWORD` in your ignored `.env`, then run `npm run seed`. Use a password with at least 10 characters, including letters and numbers. The command preserves existing admin credentials and rejects an already registered regular account. A platform admin and a workspace admin are distinct roles.

For a disposable presentation database, set `DATA_DIR=.data-demo` in the current CMD session and run `npm run seed -- --demo`, then `npm run dev` in that session. The fixture command inserts two workspaces, five projects, forty tasks, sample collaboration records, and eight synthetic teammates.

## Local account recovery

With the API stopped, run `node server/recover.js your-email@example.com`. Restart the application and choose **Use recovery code** on the sign-in page. The code can be used once and expires in 15 minutes. Account and workspace data stay in the same directory.

