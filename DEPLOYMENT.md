# 🚀 Deployment Guide

This guide covers deploying **Prompt Nexus** to four platforms. In all cases:
- The **Django backend** runs on Render or Railway (they support Docker)
- The **Angular frontend** runs on Netlify or Vercel (they build static sites)
- **PostgreSQL** and **Redis** are add-ons provided by the hosting platform

---

## Option A — Render (recommended, easiest)

Render can deploy the entire stack from one `render.yaml` file.

### Step 1 — Push to GitHub
```bash
git init
git add .
git commit -m "initial commit"
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

### Step 2 — Deploy via Blueprint
1. Go to [https://dashboard.render.com/blueprints](https://dashboard.render.com/blueprints)
2. Click **"New Blueprint Instance"**
3. Connect your GitHub repo
4. Render reads `render.yaml` and creates: backend service, frontend service, PostgreSQL, Redis
5. Click **"Apply"** — deployment takes ~5 minutes

### Step 3 — Find your URLs
After deploy, Render gives you:
- Backend: `https://promptnexus-backend.onrender.com`
- Frontend: `https://promptnexus-frontend.onrender.com`

### Step 4 — Update frontend proxy URL
Edit `netlify.toml` or `frontend/vercel.json` — replace the backend URL if needed.

> **Free tier note:** Render free services spin down after 15 min of inactivity. First request may be slow (~30s).

---

## Option B — Railway

Railway is great for full-stack Docker apps with one click.

### Step 1 — Install Railway CLI
```bash
npm install -g @railway/cli
railway login
```

### Step 2 — Create project and add services

```bash
# From project root
railway init
```

In the Railway dashboard, create **4 services**:

#### PostgreSQL
- Click **"Add Plugin"** → **PostgreSQL**
- Note the connection variables (auto-injected)

#### Redis
- Click **"Add Plugin"** → **Redis**
- Note `REDIS_HOST` and `REDIS_PORT`

#### Backend service
- New Service → **"GitHub Repo"** → select your repo
- Set **Root Directory** = `backend`
- Set environment variables:
  ```
  SECRET_KEY=<random string>
  JWT_SECRET=<random string>
  DEBUG=False
  ALLOWED_HOSTS=*
  DATABASE_URL=${{Postgres.DATABASE_URL}}
  REDIS_URL=${{Redis.REDIS_URL}}
  ```

#### Frontend service  
- New Service → **"GitHub Repo"** → same repo
- Set **Root Directory** = `frontend`
- Build Command: `npm install --legacy-peer-deps && npm run build:prod`
- Start Command: *(leave blank — Railway detects Dockerfile)*

### Step 3 — Get your URLs
Railway assigns `*.up.railway.app` URLs to each service automatically.

---

## Option C — Netlify (frontend) + Render (backend)

This is the most common combination for Angular + Django.

### Backend on Render
1. Go to [https://dashboard.render.com](https://dashboard.render.com)
2. **New → Web Service** → connect GitHub repo
3. Set:
   - **Root Directory**: `backend`
   - **Runtime**: Docker
   - **Dockerfile Path**: `./Dockerfile`
4. Add environment variables:
   ```
   SECRET_KEY=<random 50-char string>
   JWT_SECRET=<random string>
   DEBUG=False
   ALLOWED_HOSTS=*
   ```
5. Add **PostgreSQL** from Render dashboard → copy `DATABASE_URL` → add as env var
6. Add **Redis** (use [Upstash](https://upstash.com) free tier) → add `REDIS_URL` as env var
7. Note your backend URL: `https://YOUR-BACKEND.onrender.com`

### Frontend on Netlify
1. Edit `netlify.toml` — replace the redirect destination:
   ```toml
   [[redirects]]
     from   = "/api/*"
     to     = "https://YOUR-BACKEND.onrender.com/api/:splat"
   ```
2. Go to [https://app.netlify.com](https://app.netlify.com) → **"Add new site"**
3. Connect GitHub repo
4. Set build settings:
   - **Base directory**: `frontend`
   - **Build command**: `npm install --legacy-peer-deps && npm run build:prod`
   - **Publish directory**: `frontend/dist/frontend/browser`
5. Deploy!

---

## Option D — Vercel (frontend) + Render (backend)

### Backend — same as Option C above

### Frontend on Vercel
1. Edit `frontend/vercel.json` — replace the backend URL:
   ```json
   "destination": "https://YOUR-BACKEND.onrender.com/api/:path*"
   ```
2. Install Vercel CLI:
   ```bash
   npm install -g vercel
   ```
3. From the `frontend/` directory:
   ```bash
   vercel
   ```
   - Framework: **Other**
   - Root: `frontend`
   - Build: `npm install --legacy-peer-deps && npm run build:prod`
   - Output: `dist/frontend/browser`

OR use the Vercel dashboard:
1. [https://vercel.com/new](https://vercel.com/new) → Import GitHub repo
2. Set **Root Directory** = `frontend`
3. Vercel auto-reads `vercel.json`

---

## Free Tier Redis (for any platform)

If your hosting platform doesn't include Redis, use **Upstash** (free, no credit card):

1. Go to [https://upstash.com](https://upstash.com) → Create account
2. **Create Database** → choose region closest to your backend
3. Copy the `REDIS_URL` (format: `redis://default:PASSWORD@HOST:PORT`)
4. Add it as `REDIS_URL` environment variable on your backend service

---

## Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `SECRET_KEY` | ✅ | Django secret key (50+ random chars) |
| `JWT_SECRET` | ✅ | JWT signing secret |
| `DEBUG` | ✅ | Set to `False` in production |
| `ALLOWED_HOSTS` | ✅ | Set to `*` or your domain |
| `DATABASE_URL` | Either/Or | Full PostgreSQL URL (Render/Railway format) |
| `POSTGRES_*` | Either/Or | Individual DB vars (Docker Compose) |
| `REDIS_URL` | Either/Or | Full Redis URL (Upstash format) |
| `REDIS_HOST/PORT` | Either/Or | Individual Redis vars (Docker Compose) |

---

## Quick Secret Key Generator

Run this in Python to generate secure keys:
```python
import secrets
print("SECRET_KEY =", secrets.token_urlsafe(50))
print("JWT_SECRET =", secrets.token_urlsafe(32))
```
