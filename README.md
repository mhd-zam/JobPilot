# JobPilot

A job scraping automation tool with a modern web dashboard.

## What It Does

JobPilot automates the tedious process of searching for jobs across multiple platforms. Instead of manually browsing LinkedIn and Indeed, you can:

1. **Scrape Jobs Automatically** — The backend uses Playwright to log into job portals, search with your criteria (locations, keywords), and extract job listings.
2. **Store & Deduplicate** — Scraped jobs are saved to MongoDB. Duplicate listings (same title + company + URL) are automatically skipped.
3. **Browse in One Place** — The frontend dashboard displays all scraped jobs in a clean, filterable interface.
4. **Apply Directly** — Each job card links directly to the original posting for easy application.

## How It Works

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│   Frontend  │──────▶│   Backend   │──────▶│  Playwright │
│  (Next.js)  │       │  (Express)  │       │  (Scraper)  │
└─────────────┘       └─────────────┘       └─────────────┘
       │                     │
       │                     ▼
       │              ┌─────────────┐
       │◀─────────────│   MongoDB   │
       │              │   (Prisma)  │
                      └─────────────┘
```

1. User clicks "Scrape LinkedIn" on the dashboard.
2. Frontend sends `POST /api/scrape/linkedin` to the backend.
3. Backend launches Playwright, logs into LinkedIn, and scrapes job listings.
4. Jobs are saved to MongoDB via Prisma (duplicates skipped).
5. Frontend fetches updated jobs via `GET /api/jobs` and displays them.

## Tech Stack

| Layer     | Technology                                      |
| --------- | ----------------------------------------------- |
| Backend   | Node.js, Express, TypeScript, Prisma, MongoDB |
| Frontend  | Next.js 14, TailwindCSS, shadcn/ui            |
| Scraping  | Playwright (LinkedIn, Indeed)                  |

## Project Structure

```
job-automation/
├── backend/          # Express API Server
│   ├── src/
│   │   ├── controllers/  # API logic (scrape, jobs)
│   │   ├── routes/       # API routes
│   │   ├── scrapers/     # Playwright scrapers
│   │   └── server.ts     # Entry point
│   └── prisma/           # Database schema
└── frontend/         # Next.js Dashboard
    └── src/
        ├── app/          # Pages (App Router)
        ├── components/   # UI components
        └── lib/          # Utilities (API client)
```

## Quick Start

### Backend (Port 4000)
```bash
cd backend
npm install
npm run build
node dist/server.js
```

### Frontend (Port 3000)
```bash
cd frontend
npm install
npm run dev
```

## API Endpoints

| Method | Endpoint              | Description          |
| ------ | --------------------- | -------------------- |
| GET    | `/api/jobs`           | List all jobs        |
| POST   | `/api/scrape/linkedin`| Trigger LinkedIn scrape |
| POST   | `/api/scrape/indeed`  | Trigger Indeed scrape   |

## Environment Variables

**Backend** (`backend/.env`):
- `DATABASE_URL` - MongoDB connection string
- `LINKEDIN_EMAIL` / `LINKEDIN_PASSWORD` - LinkedIn credentials
- `PORT` - Server port (default: 4000)

**Frontend** (`frontend/.env.local`):
- `NEXT_PUBLIC_API_URL` - Backend API URL (default: `http://localhost:4000/api`)
