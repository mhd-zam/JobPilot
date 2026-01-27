# JobPilot — Project Overview

> An AI-powered job search automation platform that scrapes jobs, matches resumes, and generates tailored applications.

---

## 🎯 Problem Statement

Job hunting is tedious and repetitive:
- Manually browsing multiple job portals (LinkedIn, Indeed)
- Reading through hundreds of job descriptions
- Tailoring resumes for each application
- Writing cover letters from scratch

**JobPilot automates this entire workflow.**

---

## 💡 Solution

JobPilot is a full-stack application that:

1. **Scrapes job listings** from LinkedIn and Indeed automatically
2. **Stores all jobs** in a centralized database (no duplicates)
3. **Analyzes job-resume fit** using AI (match score, skill gaps)
4. **Generates tailored resumes** highlighting relevant experience
5. **Creates custom cover letters** for each application
6. **Exports professional PDFs** with multiple template options

---

## 🏗️ Architecture

```
┌─────────────────┐      ┌─────────────────┐      ┌─────────────────┐
│    Frontend     │      │     Backend     │      │    Database     │
│   (Next.js)     │◄────►│   (Express)     │◄────►│   (MongoDB)     │
│   Port: 3000    │      │   Port: 4000    │      │   via Prisma    │
└─────────────────┘      └─────────────────┘      └─────────────────┘
                                │
                    ┌───────────┴───────────┐
                    │                       │
              ┌─────▼─────┐          ┌──────▼──────┐
              │ Playwright │          │  Gemini AI  │
              │ (Scraper)  │          │ (Analysis)  │
              └────────────┘          └─────────────┘
```

---

## 🛠️ Tech Stack

| Component       | Technology                        |
|-----------------|-----------------------------------|
| **Frontend**    | Next.js 14, React, TypeScript     |
| **Styling**     | TailwindCSS, shadcn/ui            |
| **Backend**     | Node.js, Express, TypeScript      |
| **Database**    | MongoDB (via Prisma ORM)          |
| **Scraping**    | Playwright (headless browser)     |
| **AI**          | Google Gemini API                 |
| **Auth**        | JWT (JSON Web Tokens)             |
| **PDF**         | Playwright (server-side render)   |
| **Deployment**  | Docker, Docker Compose, NGINX     |

---

## 📱 Key Features

### 1. Job Scraping

The system uses **Playwright** (a headless browser automation tool) to:
- Log into LinkedIn/Indeed with stored credentials
- Search for jobs based on keywords and locations
- Scroll through results and extract job data
- Handle pagination automatically

**What's captured:**
- Job title, company name, location
- Direct apply URL
- Full job description
- Posted date

### 2. Smart Filtering & Search

Users can filter jobs by:
- **Keyword** — Search in title/company/description
- **Location** — Filter by city/region
- **Source** — LinkedIn only, Indeed only, or both
- **Date Range** — Last 24 hours, 7 days, or 30 days

The interface supports **infinite scroll** for seamless browsing.

### 3. AI-Powered Resume Matching

When a user selects a job, the system:
- Compares their resume against the job description
- Calculates a **match score** (0-100)
- Lists **matching skills** (what you have)
- Lists **missing skills** (skill gaps)
- Provides a **brief reason** for the score

This is cached in the database to avoid repeated API calls.

### 4. Tailored Resume Generation

The AI rewrites the user's resume to:
- Emphasize skills mentioned in the job description
- Reorder sections to highlight relevant experience
- Update the summary/objective section
- **Never invents fake information** — only reorganizes existing content

### 5. Cover Letter Generation

A professional cover letter is generated that:
- References specific achievements from the resume
- Matches the tone and requirements of the job
- Follows standard cover letter structure
- Is ready to copy-paste or export

### 6. PDF Export

Resumes can be exported as PDF with three template options:

| Template    | Style                                    |
|-------------|------------------------------------------|
| Classic     | Traditional serif font, ATS-friendly     |
| Modern      | Clean sans-serif with accent colors      |
| Minimalist  | Light, spacious, contemporary design     |

The PDF is generated server-side using Playwright to ensure consistent rendering.

---

## 📊 Database Schema

### User
Stores user profile and extracted resume data:
- Email, password (hashed)
- Resume text (raw uploaded content)
- Skills extracted by AI
- Experience level (Entry/Mid/Senior/Lead)
- Preferred roles and locations

### Job
Stores scraped job listings:
- Title, company, location
- Apply URL, source (linkedin/indeed)
- Full description text
- Skills, salary, experience level (AI-extracted)
- **Unique constraint** on title + company + URL (prevents duplicates)

### GeneratedApplication
Links users to jobs with AI-generated content:
- Reference to User and Job
- Generated cover letter
- Tailored resume
- Application status

### JobAnalysisCache
Caches AI analysis to reduce API costs:
- Hash of job description
- Match score and analysis
- Matching/missing skills

---

## 🔐 Authentication Flow

1. User registers with email/password
2. Password is hashed before storage
3. On login, credentials are validated
4. Server issues a JWT token
5. Frontend stores token in localStorage
6. Token is sent with every API request
7. Backend middleware validates token

---

## 🐳 Docker Deployment

The entire application runs in Docker containers:

```
docker-compose up
```

**Container Setup:**
- **nginx** — Reverse proxy (routes / to frontend, /api to backend)
- **frontend** — Next.js production build
- **backend** — Express server with Playwright
- **mongodb** — Database (or connects to MongoDB Atlas)

---

## 📂 Project Structure

```
job-automation/
├── backend/
│   ├── src/
│   │   ├── controllers/     # API request handlers
│   │   ├── services/        # Business logic (AI, auth, PDF)
│   │   ├── routes/          # Express route definitions
│   │   ├── scrapers/        # Playwright automation scripts
│   │   ├── repositories/    # Database access layer
│   │   ├── middleware/      # Auth, error handling
│   │   ├── config/          # Environment configuration
│   │   └── server.ts        # Application entry point
│   └── prisma/
│       └── schema.prisma    # Database models
│
├── frontend/
│   ├── src/
│   │   ├── app/             # Next.js pages (App Router)
│   │   ├── components/      # Reusable UI components
│   │   ├── services/        # API client functions
│   │   ├── context/         # React context (auth state)
│   │   └── types/           # TypeScript interfaces
│   └── public/              # Static assets
│
├── nginx/                   # Reverse proxy configuration
├── docker-compose.yml       # Production deployment
└── docker-compose.dev.yml   # Development setup
```

---

## 🔄 Typical User Workflow

```
1. REGISTER/LOGIN
   └─► Create account or sign in

2. CONFIGURE PROFILE
   └─► Upload resume (PDF or paste text)
   └─► AI extracts skills and preferences

3. SCRAPE JOBS
   └─► Click "Scrape LinkedIn" or "Scrape Indeed"
   └─► System fetches latest job listings

4. BROWSE & FILTER
   └─► Search by keyword/location
   └─► Filter by source and date

5. ANALYZE & APPLY
   └─► Select a job to see details
   └─► View AI match score
   └─► Generate tailored resume
   └─► Generate cover letter
   └─► Download as PDF

6. APPLY EXTERNALLY
   └─► Click "Apply Now" to open original job posting
   └─► Submit your tailored resume + cover letter
```

---

## 🚀 Future Enhancements

- **Email notifications** for new matching jobs
- **Auto-apply** integration (where platforms allow)
- **Job tracking** — Applied, Interview, Offer, Rejected
- **More job sources** — Glassdoor, AngelList, etc.
- **Resume parsing** — Direct PDF upload with OCR

---

## 👨‍💻 Technical Highlights

- **Layered Architecture** — Controller → Service → Repository pattern
- **Zod Validation** — Runtime type checking for API requests
- **Prisma ORM** — Type-safe database queries
- **React Server Components** — Optimized Next.js rendering
- **Debounced Search** — Prevents excessive API calls
- **Infinite Scroll** — IntersectionObserver for pagination
- **In-Memory Content Store** — Temporary PDF content with TTL
- **Environment Validation** — Fails fast on missing config

---

*This project demonstrates full-stack development skills including web scraping, AI integration, authentication, and modern deployment practices.*
