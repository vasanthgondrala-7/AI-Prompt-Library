# ⬡ Prompt Nexus — AI Image Prompt Library

A full-stack web application to store, browse, and manage AI image generation prompts. Built with Angular 17, Django, PostgreSQL, and Redis — containerised with Docker Compose.

---

## ✨ Features

- **Prompt Library** — Browse all prompts with complexity badges and live view counts
- **Prompt Detail** — View full prompt content; every visit increments a Redis counter
- **Create Prompt** — Reactive Angular form with full validation
- **Tag System** — Tag prompts (Cyberpunk, Anime, Fantasy…) and filter by tag *(Bonus B)*
- **JWT Authentication** — Register/Login; only authenticated users can create prompts *(Bonus A)*
- **Docker Compose** — One command spins up the full stack

---

## 🛠 Tech Stack

| Layer        | Technology                     |
|--------------|--------------------------------|
| Frontend     | Angular 17 (standalone, signals) |
| Backend      | Python 3.11 + Django 4.2       |
| API Style    | Plain Django views + JsonResponse |
| Database     | PostgreSQL 15                  |
| Cache/Counter| Redis 7                        |
| Auth         | JWT (PyJWT)                    |
| Container    | Docker + Docker Compose        |
| Web Server   | Nginx (serves Angular build + proxies /api) |

---

## 🚀 Quick Start (Docker)

### Prerequisites
- [Docker](https://docs.docker.com/get-docker/) + [Docker Compose](https://docs.docker.com/compose/) installed

### Run
```bash
git clone https://github.com/your-username/ai-prompt-library.git
cd ai-prompt-library
docker-compose up --build
```

The app will be available at **http://localhost:3000**

> **Default admin account:** `admin` / `admin123` (auto-created on first run)

### Stop
```bash
docker-compose down          # keep volumes (data persists)
docker-compose down -v       # remove volumes (fresh start)
```

---

## 🔌 API Endpoints

| Method | Endpoint               | Auth Required | Description                        |
|--------|------------------------|---------------|------------------------------------|
| GET    | `/api/prompts/`        | No            | List all prompts (supports `?tag=slug`) |
| POST   | `/api/prompts/`        | Yes (JWT)     | Create a new prompt                |
| GET    | `/api/prompts/:id/`    | No            | Get prompt detail + increment view count |
| GET    | `/api/tags/`           | No            | List all tags                      |
| POST   | `/api/auth/login/`     | No            | Login → returns JWT token          |
| POST   | `/api/auth/register/`  | No            | Register → returns JWT token       |

### Example: Create a Prompt
```bash
# 1. Login to get token
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}' | python3 -m json.tool | grep token | cut -d'"' -f4)

# 2. Create prompt
curl -X POST http://localhost:3000/api/prompts/ \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "Neon Cyberpunk Alley",
    "content": "A rain-soaked alley in a cyberpunk megacity at midnight, neon signs reflected in puddles, holographic ads floating in mist, cinematic, 8k, unreal engine",
    "complexity": 7,
    "tag_ids": [1]
  }'
```

---

## 📁 Project Structure

```
ai-prompt-library/
├── backend/
│   ├── config/
│   │   ├── settings.py        # Django settings (env-based)
│   │   ├── urls.py            # Root URL config
│   │   └── wsgi.py
│   ├── prompts/
│   │   ├── models.py          # Prompt + Tag models
│   │   ├── views.py           # All API views + JWT auth
│   │   ├── urls.py            # App URL patterns
│   │   ├── admin.py
│   │   └── migrations/
│   ├── requirements.txt
│   ├── entrypoint.sh          # Wait for DB → migrate → seed → serve
│   └── Dockerfile
│
├── frontend/
│   ├── src/app/
│   │   ├── components/
│   │   │   ├── navbar/        # Sticky navbar with auth state
│   │   │   ├── prompt-list/   # Grid view with tag filtering
│   │   │   ├── prompt-detail/ # Detail + live view counter
│   │   │   ├── add-prompt/    # Reactive form (auth-guarded)
│   │   │   └── login/         # Login + Register
│   │   ├── services/
│   │   │   ├── prompt.service.ts
│   │   │   └── auth.service.ts
│   │   ├── interceptors/
│   │   │   └── auth.interceptor.ts  # Attaches JWT to requests
│   │   ├── guards/
│   │   │   └── auth.guard.ts        # Protects /add-prompt
│   │   ├── models/
│   │   │   └── prompt.model.ts
│   │   ├── app.routes.ts      # Lazy-loaded routes
│   │   └── app.config.ts
│   ├── nginx.conf             # Reverse proxy /api → backend
│   └── Dockerfile             # Multi-stage: build → nginx
│
├── docker-compose.yml
├── .env
└── README.md
```

---

## 🏛 Architectural Choices

### Backend
- **Plain Django views** (not DRF) — as specified. `JsonResponse` returns JSON directly. `csrf_exempt` is used since auth is handled via JWT in the `Authorization` header.
- **Redis as source of truth for view counts** — `INCR prompt:{id}:views` is atomic and fast. PostgreSQL is never written to on GET requests.
- **JWT over sessions** — stateless, works cleanly across the nginx proxy without CSRF complexity.
- **entrypoint.sh** — handles the startup race condition between Django and PostgreSQL by polling until the DB is ready, then runs migrations automatically.

### Frontend
- **Standalone Angular 17 components** — no NgModules needed; cleaner and more tree-shakeable.
- **Lazy-loaded routes** — each component is loaded on demand, keeping the initial bundle small.
- **Shared `PromptService`** — single source of truth for all API calls; components stay clean.
- **HTTP Interceptor** — automatically attaches the JWT `Authorization` header to every outbound request.
- **`AuthService` with Angular signals** — reactive username state that updates the navbar instantly on login/logout.

### DevOps
- **Multi-stage Docker build for Angular** — Node builds the app, then Nginx serves the static files. The final image is ~25MB instead of ~1GB.
- **Nginx as reverse proxy** — routes `/api/*` to the Django container; all other paths serve `index.html` (enabling Angular client-side routing).
- **Health checks** — Docker Compose waits for Postgres and Redis to be healthy before starting the backend.

---

## 🎁 Bonus Features Completed

| Bonus | Status | Notes |
|-------|--------|-------|
| A — JWT Auth | ✅ | Login, Register, protected POST /prompts/ |
| B — Tagging | ✅ | Tag model (M2M), filter by tag in API + UI |
| C — Deployment | See below | |

### Deploying to Render (free tier)
1. Create a **Web Service** for the backend (Docker), set env vars from `.env`
2. Create a **PostgreSQL** database, copy the connection URL into env vars
3. Create a **Redis** instance (Render free tier or Upstash)
4. Create a **Static Site** or **Web Service** for the frontend (Docker)
5. Set `FRONTEND_PORT=80` and update `ALLOWED_HOSTS` to your Render domain

---

## 🔧 Local Dev (without Docker)

```bash
# Backend
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
# Set env vars or create .env, then:
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver

# Frontend (separate terminal)
cd frontend
npm install --legacy-peer-deps
npm start   # runs on :4200, proxies /api to localhost:8000
```

---

## 📸 Screenshots

> Add screenshots of your running app here before submission.

---

## 📝 Assumptions & Trade-offs

- Redis data (view counts) resets if the Redis container is restarted without a persistent volume. The compose file mounts a named volume to avoid this.
- The Angular build uses `--legacy-peer-deps` due to minor peer dependency conflicts in Angular 17's ecosystem.
- For simplicity, the development backend uses Django's built-in dev server. For production, swap to Gunicorn by updating `entrypoint.sh`.
