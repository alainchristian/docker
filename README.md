# Docker Demo: React + Express + PostgreSQL

A minimal 3-container Todo app that demonstrates Docker Compose orchestration:

- **frontend** — React app (dev server), port `3000`
- **backend** — Express REST API, port `5000`
- **db** — PostgreSQL 16, port `5432`, with a named volume so data survives restarts

## Prerequisites (Windows)

1. **Docker Desktop** installed and running (you said you already have this).
2. WSL2 backend enabled (default on modern Docker Desktop installs).
3. No need to install Node.js or PostgreSQL locally — everything runs inside containers.

## Project structure

```
docker-demo/
├── docker-compose.yml
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── index.js
│   └── init.sql        # runs automatically on first DB startup
└── frontend/
    ├── Dockerfile
    ├── package.json
    ├── public/index.html
    └── src/
        ├── index.js
        ├── App.js
        └── index.css
```

## How to run it

1. Unzip the project and open **PowerShell** or **Command Prompt** in the `docker-demo` folder.
2. Build and start all three containers:

   ```
   docker compose up --build
   ```

3. Wait for the logs to show:
   - `docker_demo_db` passing its health check
   - `Backend API listening on port 5000`
   - the React dev server compiling successfully

4. Open your browser to **http://localhost:3000**

You should see a Todo list pre-seeded with 3 items (inserted by `init.sql`). Add, check off, and delete tasks — each action goes: **browser → backend container (port 5000) → Postgres container (port 5432)**.

## Useful commands

| Action | Command |
|---|---|
| Start (foreground, see logs) | `docker compose up` |
| Start (detached/background) | `docker compose up -d` |
| Stop | `docker compose down` |
| Stop and wipe DB volume too | `docker compose down -v` |
| Rebuild after code changes | `docker compose up --build` |
| View running containers | `docker compose ps` |
| View logs for one service | `docker compose logs -f backend` |
| Open a shell inside a container | `docker compose exec backend sh` |
| Connect to Postgres directly | `docker compose exec db psql -U demo_user -d demo_db` |

## What this demonstrates

- **Multi-container orchestration** via a single `docker-compose.yml`
- **Service networking** — containers reach each other by service name (`backend` connects to Postgres using host `db`, not `localhost`)
- **Environment variables** for configuration (DB credentials passed into both `db` and `backend`)
- **Named volumes** (`db_data`) so your Postgres data persists across `docker compose down` / `up` cycles (but not `down -v`)
- **Health checks** (`depends_on: condition: service_healthy`) so the backend doesn't try to connect before Postgres is actually ready
- **Automatic DB seeding** — `init.sql` is mounted into Postgres's `docker-entrypoint-initdb.d` folder, which Postgres runs automatically only on a fresh (empty) volume

## Notes on the frontend → backend connection

The React app runs in your **browser**, not inside a container, so its JavaScript calls the backend using `http://localhost:5000`, the port Docker published to your host machine — not the internal container hostname `backend`. That internal hostname is only usable *between* containers (e.g., backend → db).

## Troubleshooting

- **Port already in use**: If 3000, 5000, or 5432 are already taken on your machine, edit the `ports:` mappings in `docker-compose.yml` (format is `"HOST:CONTAINER"`) and change the left-hand side.
- **Frontend can't reach backend**: Check `docker compose logs backend` for errors, and confirm you can hit `http://localhost:5000/api/health` directly in the browser.
- **Changes to init.sql not taking effect**: Postgres only runs init scripts on a completely fresh volume. Run `docker compose down -v` then `docker compose up --build` to force re-seeding.
