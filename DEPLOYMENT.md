# Deployment

NEXORA has a password-protected office deployment on [Railway](https://nexora-production-6f0c4da7.up.railway.app). The Railway Trial service runs the React build and Express API in one container and uses a persistent volume mounted at `/data` for PGlite. No billing information was supplied. The trial link depends on remaining trial credits and availability.

Run `railway up . --path-as-root --service nexora --detach` from this directory to redeploy to the linked service. The container refuses to run on Railway unless both `REVIEW_PASSWORD` and the persistent mount are present. The review username is `reviewer`. Store the password in Railway variables and share it through a private channel. Reviewer authentication controls entry to the site. Users then register or sign into the app separately.

For a single persistent host under your control, install Node 22+, run `npm ci` and `npm run build`, set `DATA_DIR` to a backed-up writable directory, and run `npm start`. The process listens on loopback port 5080. To publish from that host, use an authorized HTTPS reverse proxy, set `NODE_ENV=production` and the exact external `APP_ORIGIN`, configure DNS or a provider subdomain, and configure the proxy for the application port. Use one process per PGlite directory. Enable only after validating session cookies and storage persistence on that host. Rebuild and restart for subsequent updates, after backing up the data directory.

## Provider compatibility checked

- GitHub Pages serves static content. It cannot serve the Express API. [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)
- Render Free web services have ephemeral filesystems and lack persistent disks. This architecture would lose local PGlite state on restart. [Render Free](https://render.com/docs/free)
- Cloudflare D1 Free has its own SQL service and hard quotas, including five million row reads and 100,000 row writes per day. Cloudflare deployment requires a Workers port and a database migration to D1. [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/) · [D1 FAQ](https://developers.cloudflare.com/d1/reference/faq/)

Railway Trial was authorized for this office review. See [Railway plan limits](https://docs.railway.com/pricing/free-plan).

