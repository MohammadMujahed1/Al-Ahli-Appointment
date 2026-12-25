# Al-Ahli Hospital: online appointment booking

[![CI](https://github.com/MohammadMujahed1/Al-Ahli-Appointment/actions/workflows/ci.yml/badge.svg)](https://github.com/MohammadMujahed1/Al-Ahli-Appointment/actions/workflows/ci.yml)

Course project of the Software Engineering Lab, Palestine Polytechnic University (Track B, web application).

Patients request outpatient appointments online and follow their status. The receptionist confirms a request
with a time or rejects it with a reason.

> This is a student project. It is **not** an official website of Al-Ahli Hospital, it is not connected to its
> systems, and the clinic hours are sample data. Do not enter real personal information.

| Member | Student ID | Main responsibility |
| --- | --- | --- |
| Mohammad Mujahed (team leader) | 231095 | Login and JWT, submitting requests, Docker and deployment |
| Islam Jaradat | 231035 | React foundation, dashboard, Template Method, CI |
| Raneem Masalmeh | 221162 | Database, ORM and repositories, registration, tracking and cancelling |
| Murad Atawneh | 231233 | API foundation, clinic management, rejecting, API tests and documentation |

Live website: <https://al-ahli-appointment.vercel.app> (API documentation: <https://al-ahli-appointment.vercel.app/api/docs/>)

Jira board: [AHL](https://ppu-team5.atlassian.net/jira/software/projects/AHL/boards/35/backlog)

## Run it with Docker

You need only [Docker Desktop](https://www.docker.com/products/docker-desktop/).

```bash
cp .env.example .env
docker compose up --build
```

| | |
| --- | --- |
| Website | <http://localhost:8080> |
| API documentation | <http://localhost:8080/api/docs/> |

Demo accounts of the local database (the live website uses other passwords):

| Role | Mobile number | Password |
| --- | --- | --- |
| Receptionist | 0590000001 | Reception@2026 |
| Patient | 0599000001 | Patient@2026 |

## Run it without Docker

You need Node.js 22 or newer and MySQL 8.

```bash
# API: http://localhost:5000
cd backend
cp .env.example .env          # set DB_PASSWORD and JWT_SECRET
npm install
npx sequelize-cli db:create
npm run db:migrate
npm run db:seed
npm run dev

# Website: http://localhost:5173 (in a second terminal)
cd frontend
npm install
npm run dev
```

## Tests

```bash
cd backend
npm run test:unit             # business rules, no database needed
npm run test:integration      # API + a real MySQL database (ahli_appointments_test)
npm run lint

cd frontend
npm test
npm run lint
```

GitHub Actions runs all of them on every pull request.

## Architecture

![Architecture](docs/diagrams/architecture.png)

```text
frontend/     React website in Arabic (Vite, React Router, Axios)
backend/
  src/routes          addresses, and which guards protect them
  src/middleware      JWT check, role check, input validation, rate limit, error handler
  src/controllers     HTTP request in, status code and JSON out
  src/services        business rules (BR-01 to BR-11)
  src/repositories    all database queries (Sequelize)
  src/models          the four tables as Sequelize models
  migrations, seeders database structure and sample data
  tests               unit and integration tests
api/          entry point of the API on Vercel
docs/         API, design patterns, deployment, diagrams, Postman collection
```

More: [API endpoints](docs/api-endpoints.md) · [Design patterns](docs/design-patterns.md) ·
[Deployment](docs/deployment.md)

## How we work

1. Every change starts from a Jira ticket. Move it to **In Progress**.
2. Create a branch with the ticket key: `feature/AHL-16-submit-request`.
3. Start every commit message with the key: `AHL-16: check the preferred date`.
4. Open a pull request to `main`. CI must be green and a project admin must approve it
   (see [CODEOWNERS](.github/CODEOWNERS)). Nobody pushes to `main` directly.
5. After the merge, move the ticket to **Done**.

Never commit `.env` files or passwords.
