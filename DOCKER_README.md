# One-Click Docker Production Setup

This guide explains how to deploy the **Job Automation** monorepo using Docker Compose and NGINX.

## Architecture
- **Reverse Proxy**: NGINX (Port 80/443) -> Routes traffic
- **Frontend**: Next.js (Port 3000 internal) -> Served via path `/`
- **Backend**: Express/Node (Port 4000 internal) -> Served via path `/api`
- **Database**: Connected via connection string in `.env` (Project uses external DB or you can add a db service)

## Prerequisites
- Docker Engine & Docker Compose installed

## Setup Instructions

### 1. Environment Variables
Copy the example files and configure your secrets:

```bash
cp frontend/.env.example frontend/.env.local
cp backend/.env.example backend/.env
```
Fill in the real values in `.env` files.

### 2. Run in Production Mode
Build and start the services detached:

```bash
docker compose up -d --build
```
- Access Frontend: `http://localhost`
- Access Backend API: `http://localhost/api`

### 3. Run in Development Mode
For live reloading and exposed ports:

```bash
docker compose -f docker-compose.dev.yml up --build
```
- Frontend: `http://localhost:3000`
- Backend: `http://localhost:4000`
- NGINX Proxy: `http://localhost:8080` (Proxies to front/back)

### 4. Zero-Downtime Deployment
To update with zero downtime (rolling updates not fully supported in simple compose, but valid for minimization):

```bash
docker compose pull
docker compose up -d --no-deps --build <service_name>
```

## Troubleshooting
- **Logs**: `docker compose logs -f`
- **Restart**: `docker compose restart nginx`
- **Shell Access**: `docker compose exec backend sh`
