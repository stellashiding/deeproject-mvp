# Deeproject Full-Stack MVP

This package combines the Deeproject frontend with a small MongoDB-backed API. The frontend and backend are deliberately separated so each can be deployed, tested, and replaced independently.

## Project structure

```text
deeproject-fullstack-mvp/
├── frontend/                 Static browser application
├── backend/                  Node.js API and MongoDB persistence
│   └── src/
│       ├── config/           Centralized environment configuration
│       ├── db/               MongoDB connection and indexes
│       ├── middleware/       HTTP request and error handling
│       ├── repositories/     Database access
│       ├── routes/           API endpoints
│       └── services/         Application logic and evaluator registry
└── docker-compose.yml        Optional local MongoDB
```

## Design principles

- **Configuration-driven:** deployment values live in environment variables and `frontend/runtime-config.js`, not inside business logic.
- **Layered services:** routes handle HTTP, services enforce application rules, and repositories handle persistence.
- **Replaceable persistence:** MongoDB access is isolated behind a repository.
- **Event-oriented logging:** frontend workflow events are stored as independent records with stable event IDs.
- **Idempotent writes:** participants, sessions, frameworks, and reviews use stable identifiers and upserts.
- **Extensible evaluation:** the evaluator registry is an explicit extension point. No trained algorithm is claimed or enabled in this MVP.
- **Safe credentials:** MongoDB credentials remain in the backend `.env` and are never sent to the browser.
- **Resilient frontend:** `hybrid` mode keeps local browser saves if the API is temporarily unavailable.

## What the backend stores

- participant profiles;
- study sessions;
- interaction events;
- framework artifacts;
- scenario reviews, human snapshots, trajectory records, and comparison decisions.

MongoDB collections and indexes are created automatically when the API starts.

## 1. Configure MongoDB

### MongoDB Atlas

Create a database user and obtain the Atlas connection string. Copy the environment template:

```bash
cd backend
cp .env.example .env
```

Edit `.env`:

```env
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB_NAME=deeproject_mvp
CORS_ORIGINS=http://localhost:8003,http://127.0.0.1:8003,https://YOUR_GITHUB_USERNAME.github.io
ADMIN_API_KEY=replace-with-a-long-random-secret
```

Do not commit `.env`.

### Optional local MongoDB

From the project root:

```bash
docker compose up -d mongodb
```

Then use this backend value:

```env
MONGODB_URI=mongodb://127.0.0.1:27017
```

## 2. Start the backend

```bash
cd backend
npm install
npm run dev
```

The API runs at:

```text
http://localhost:4000/api/v1
```

Check it with:

```bash
curl http://localhost:4000/api/v1/health
```

## 3. Start the frontend

Open `frontend/runtime-config.js` and confirm:

```js
window.DEEPROJECT_RUNTIME_CONFIG = {
  storageMode: "hybrid",
  apiBaseUrl: "http://localhost:4000/api/v1"
};
```

Then:

```bash
cd frontend
python3 -m http.server 8003
```

Open:

```text
http://localhost:8003
```

## Storage modes

Set `storageMode` in `frontend/runtime-config.js`:

- `local`: browser `localStorage` and JSON export only;
- `hybrid`: local save plus API sync, with local fallback when the API is unavailable;
- `remote`: API errors are surfaced instead of silently falling back.

`hybrid` is recommended for early user testing.

## API endpoints

```text
GET  /api/v1/health
GET  /api/v1/capabilities
POST /api/v1/participants
POST /api/v1/study-sessions
POST /api/v1/events
POST /api/v1/frameworks
POST /api/v1/scenario-reviews
POST /api/v1/evaluate
GET  /api/v1/admin/study-sessions
GET  /api/v1/admin/study-sessions/:sessionId
```

`POST /evaluate` intentionally returns `501 Not Implemented` while automatic evaluation is disabled. A future evaluator can be registered through `backend/src/services/evaluator-registry.js` without changing persistence or frontend logging.

The two `/admin` endpoints support lightweight workflow monitoring and require the secret in the `x-admin-key` request header. Do not place this key in frontend files.

## Deploying the two parts

The frontend can be deployed to GitHub Pages. The backend must be deployed to a Node-compatible service such as Render, Railway, Fly.io, or a cloud container platform.

For deployment:

1. Set the backend environment variables on the hosting service.
2. Add the GitHub Pages origin to `CORS_ORIGINS`.
3. Set `frontend/runtime-config.js` `apiBaseUrl` to the public HTTPS backend URL.
4. Never place `MONGODB_URI` in frontend files or GitHub Pages settings.

## Production boundaries

This is an MVP persistence service, not a complete production security layer. Before external production use, add authenticated accounts, authorization, rate limiting, consent and retention controls, encryption policies, audit access, monitoring, backups, and automated tests.
