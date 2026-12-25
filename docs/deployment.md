# Deployment

The website and the API run on **Vercel** as one project (one address, HTTPS). The database is a
MySQL-compatible cloud database, **TiDB Cloud Starter** (free plan).

```text
Browser ──HTTPS──> Vercel ── static files: frontend/dist
                      └───── /api/*: api/index.js (the Express app as a function) ──TLS──> TiDB Cloud
```

## 1. Create the database

1. Create an account at <https://tidbcloud.com>, then a **Starter** instance with **MySQL** compatibility.
2. Open **Connect**, create a password, and note the host, port (4000) and user.
3. In the SQL editor run: `CREATE DATABASE ahli_appointments;`
4. On your computer create the tables and the demo accounts once. Put the values in `backend/.env`:

   ```text
   DB_HOST=...            DB_PORT=4000
   DB_USER=...            DB_PASSWORD=...
   DB_NAME=ahli_appointments
   DB_SSL=true
   SEED_RECEPTIONIST_PASSWORD=<a new password, not the one in the README>
   SEED_PATIENT_PASSWORD=<a new password>
   ```

   ```bash
   cd backend
   npm install
   npm run db:migrate
   npm run db:seed
   ```

## 2. Create the Vercel project

1. Install the tool and log in: `npm install --global vercel`, then `vercel login`.
2. In the root folder of the repository run `vercel link` and create the project `al-ahli-appointment`.
3. In the Vercel dashboard open **Settings > Environment Variables** and add for **Production**:

   | Name | Value |
   | --- | --- |
   | `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | from step 1 |
   | `DB_SSL` | `true` |
   | `DB_POOL_SIZE` | `3` (each function instance opens its own pool) |
   | `JWT_SECRET` | a long random text |

4. Deploy once by hand to check it: `vercel --prod`.

## 3. Let GitHub Actions deploy

In the GitHub repository open **Settings > Secrets and variables > Actions** (repository owner only).

| Kind | Name | Value |
| --- | --- | --- |
| Secret | `VERCEL_TOKEN` | Vercel > Account Settings > Tokens |
| Secret | `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` | `orgId` and `projectId` in `.vercel/project.json` |
| Secret | `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | from step 1 |
| Variable | `VERCEL_ENABLED` | `true` |

From now on, every merge to `main` with a green CI is deployed by `.github/workflows/deploy.yml`.

## 4. Protect the main branch

**Settings > Rules > Rulesets > New ruleset > Import a ruleset**, then choose
`.github/rulesets/protect-main.json`. After that:

- nobody can push to `main` directly, not even an admin;
- a pull request needs green CI and the approval of a project admin (`.github/CODEOWNERS`).

## Check after each deployment

- `https://<project>.vercel.app/api/v1/health` answers `{ "status": "ok" }`.
- The clinics page lists 8 clinics.
- Both demo accounts can log in.
