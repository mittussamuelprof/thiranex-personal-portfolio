# Mittu S Samuel | Personal Portfolio

This is a full-stack portfolio for the Thiranex internship. Express serves a responsive HTML, CSS and vanilla JavaScript site. The project cards come from PostgreSQL on Neon. No build step or local PostgreSQL installation is required.

## Live projects

| Project | Repository | Live demo |
| --- | --- | --- |
| Personal Portfolio | [GitHub](https://github.com/mittussamuelprof/thiranex-personal-portfolio) | [Website](https://mittu-thiranex-portfolio.vercel.app/) |
| Focusboard – Task Manager | [GitHub](https://github.com/mittussamuelprof/thiranex-task-manager) | [Website](https://mittu-thiranex-focusboard.vercel.app/) |
| Circuit – E-commerce Store | [GitHub](https://github.com/mittussamuelprof/thiranex-ecommerce-store) | [Website](https://mittu-thiranex-circuit.vercel.app/) |
| Fieldnotes – Blog Platform | [GitHub](https://github.com/mittussamuelprof/thiranex-blog-platform) | [Website](https://mittu-thiranex-folio.vercel.app/) |

## Run locally

Use a recent Node.js version with npm. Development and tests used Node.js 26.15.1. Run commands in PowerShell from `01-Personal-Portfolio`.

1. On a fresh checkout, run `npm.cmd ci` to install the locked dependencies.
2. If `.env` is missing, copy `.env.example` to `.env`. Set `PORT=3001` and paste the Neon connection string for `portfolio_db` into `DATABASE_URL` in your editor. Keep the SSL settings from Neon. Keep this file private. Existing shell variables take precedence over dotenv.
3. For a new database, run `npm.cmd run db:setup` once. The current development database has already been initialized.
4. Run `npm.cmd start` and open [the portfolio](http://127.0.0.1:3001). The server listens on loopback only. Stop it with Ctrl+C.

## How it works

- `src/local.js` starts the local HTTP listener. `src/app.js` exports the Express application for both local development and Vercel. `src/database.js` creates a shared pg connection pool per running instance.
- `src/configure.js` defines the routes and serves only `public/` locally. Express 5 forwards rejected promises to the error handler. Error responses omit connection details and stack traces.
- `public/index.html` contains the profile, navigation and page sections. Edit the name, education, skills and biography here. The LeetCode anchor marked `data-leetcode` supplies the URL for both profile links. Add a contact address only when ready to share it publicly.
- `public/style.css` controls colors, responsive layouts and reduced motion. The hero illustration is a local SVG in `public/stack.svg`.
- `public/app.js` fetches the project list, then builds DOM nodes with textContent. Links require HTTPS and reject embedded credentials. GitHub links also require the github.com host. Missing links stay hidden. Loading, empty and retry states are handled in the project section.

## Vercel configuration

Use the directory containing this package.json as the project root. Follow [Vercel's Express guide](https://vercel.com/docs/frameworks/backend/express) with the Express preset and automatic build and output settings.

Set the server-side `DATABASE_URL` in Vercel for each intended environment before deployment. Use the Neon connection for `portfolio_db` with SSL enabled. Never put the value in public files or vercel.json. The local port setting is unnecessary on Vercel.

Vercel serves assets from `public/` through its CDN. `vercel.json` maps only the homepage to `/index.html` and preserves the security headers for static files. The same-origin `/api/projects` request goes to Express. Neither startup nor requests run database setup. Keep `db:setup` separate from builds.

After a future deployment, check the homepage, stylesheet, illustration and both API endpoints on the deployed domain.

## Database and project content

`src/setup.js` checks the active database on the same connection used for the transaction. It runs `sql/schema.sql` followed by `sql/seed.sql` and rolls back on failure. Both files also guard against a different database name. The schema creates `public.projects` only if absent. The seed skips duplicate titles and never updates or deletes existing records.

All four internship applications have been implemented and deployed. The live portfolio reads project statuses, descriptions, and GitHub and demonstration URLs from PostgreSQL. The seed file remains a safe initial dataset for a fresh database; the deployed database contains the completed project records.

To change existing content, edit the relevant row in Neon's table editor. Use a unique title, a description, a PostgreSQL text array for technologies and a status of `Planned`, `In progress` or `Completed`. Only select the last status after finishing the project. Use public HTTPS URLs or leave the optional fields null. Refresh the page to see changes. Editing the seed file alone will not change rows already inserted.

## Read-only HTTP API

| GET endpoint | Success | Failure |
| --- | --- | --- |
| [`/api/health`](http://127.0.0.1:3001/api/health) | 200 with `{"status":"ok"}` when the connected database is portfolio_db | 503 with `{"status":"unavailable"}` |
| [`/api/projects`](http://127.0.0.1:3001/api/projects) | 200 with a JSON array ordered by ascending id, or `[]` | 500 with a generic error |

Each project object includes `id`, `title`, `description`, `technologies`, `status`, `github_url` and `live_demo_url`. Unknown routes return 404. Neither endpoint takes input. Both use fixed SQL. Use pg placeholders such as $1 and a separate values array for future filters.

## Verification

Run `npm.cmd test`. Node's test runner uses a fake database and temporary local HTTP listeners. Tests cover health, project lists, empty results, private files, error handling, database selection and rollback. The simulated failures intentionally log generic request errors.

With the server running, check the real database and API from a second PowerShell window.

```powershell
Invoke-RestMethod http://127.0.0.1:3001/api/health
Invoke-RestMethod http://127.0.0.1:3001/api/projects | Select-Object title, status
```

If health fails, check network access and the Neon project, database and environment settings. Restart after changing `.env`. If health succeeds but projects fail, verify the schema and read permissions. A sleeping Neon instance may take a few seconds to respond.

## Attribution

Developed with OpenAI Codex assistance for implementation, documentation and testing. Review the code and follow the internship's disclosure and submission requirements.
