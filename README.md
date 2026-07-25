# 🚀 LeadDesk AI — AI-Powered Lead Management CRM

> A production-ready full-stack SaaS CRM that helps agencies collect, analyse, and manage customer enquiries using AI-powered insights.

**Built for [Digital Heroes Training Task](https://digitalheroesco.com)**

---

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Database Schema](#database-schema)
- [API Documentation](#api-documentation)
- [Authentication Flow](#authentication-flow)
- [Folder Structure](#folder-structure)
- [Deployment Steps](#deployment-steps)
- [Test Account](#test-account)
- [Future Improvements](#future-improvements)

---

## 🎯 Project Overview

LeadDesk AI is a premium SaaS CRM application designed for digital agencies. It provides:

- A **public landing page** with an AI-powered lead capture form
- An **admin dashboard** with real-time analytics and charts
- **AI-driven lead scoring** (0-100) based on budget, message quality, and engagement signals
- **Automated insights**: category tagging, priority assignment, AI summaries, and email reply generation
- **Professional data management**: search, filter, sort, paginate, and export leads
- **Secure authentication** with JWT and bcrypt password hashing

---

## ✨ Features

### Task Requirements (Digital Heroes)
- Public landing page
- Lead capture form
- Client-side validation (React Hook Form + Zod)
- Server-side validation (Zod)
- Real database (PostgreSQL + Prisma)
- Admin dashboard
- Search
- Status toggle (New, Contacted, Closed)
- Real authentication (JWT + bcrypt)
- Deployment ready
- README
- Professional folder structure
- Footer credit (Digital Heroes)

### AI Features
- **Lead Score (0-100)**: Calculated from budget range, message length/quality, company presence, phone provided, urgency & quality keywords
- **Priority**: HIGH / MEDIUM / LOW auto-assigned
- **Category**: Website, Shopify, SEO, Marketing, Custom Software
- **AI Summary**: Concise business summary of each lead
- **Suggested Email Reply**: Professional, personalised email template
- **Recommendation**: Actionable next step with urgency indicator

---

## 🛠️ Tech Stack

### Frontend
- React 19, TypeScript, Vite
- Tailwind CSS, Framer Motion
- React Router, React Hook Form, Zod
- Recharts, Axios, Sonner, Lucide React

### Backend
- Node.js, Express.js, TypeScript
- Prisma ORM, PostgreSQL
- JWT, bcryptjs, Helmet, express-rate-limit, Zod

---

## 🚀 Installation

### Prerequisites
- Node.js 18+
- npm 9+
- PostgreSQL 14+ (or free cloud: Neon / Supabase)

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your DATABASE_URL and JWT_SECRET

npx prisma migrate dev --name init
npx ts-node prisma/seed.ts
npm run dev
```

Backend runs at http://localhost:5000

### 2. Frontend Setup

```bash
cd frontend
npm install --legacy-peer-deps
npm run dev
```

Frontend runs at http://localhost:5173

---

## 🔐 Environment Variables

### Backend (backend/.env)

| Variable | Description | Example |
|---|---|---|
| DATABASE_URL | PostgreSQL connection string | postgresql://user:pass@host:5432/db |
| JWT_SECRET | Secret key for JWT signing | your-256-bit-secret |
| JWT_EXPIRES_IN | Token expiry | 24h |
| PORT | Server port | 5000 |
| NODE_ENV | Environment | development |
| FRONTEND_URL | Frontend URL for CORS | http://localhost:5173 |

### Frontend (frontend/.env)

| Variable | Description | Example |
|---|---|---|
| VITE_API_URL | Backend API URL | http://localhost:5000 |

---

## 🗄️ Database Schema

```
Lead:
  id, name, email, phone, company, budget, projectType, message,
  status (NEW|CONTACTED|QUALIFIED|PROPOSAL|CLOSED|LOST),
  leadScore (0-100), priority (LOW|MEDIUM|HIGH), category,
  summary, suggestedEmail, recommendation, notes,
  createdAt, updatedAt

User:
  id, name, email, password (bcrypt), role (ADMIN|USER),
  createdAt, updatedAt
```

---

## 📡 API Documentation

Base URL: http://localhost:5000/api

### Auth Endpoints
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | /auth/login | Public | Login |
| GET | /auth/me | Bearer JWT | Get profile |
| PUT | /auth/profile | Bearer JWT | Update profile |
| PUT | /auth/password | Bearer JWT | Update password |

### Lead Endpoints
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | /leads | Public | Submit lead form |
| GET | /leads | Bearer JWT | Get all leads |
| GET | /leads/:id | Bearer JWT | Get single lead |
| PUT | /leads/:id | Bearer JWT | Update lead |
| DELETE | /leads/:id | Admin JWT | Delete lead |

GET /leads supports: page, limit, search, status, priority, budget, projectType, sortBy, sortOrder

### Dashboard
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | /dashboard | Bearer JWT | Stats + charts data |

---

## 🔒 Authentication Flow

1. POST /api/auth/login with email + password
2. Server finds user, verifies bcrypt hash
3. Server signs JWT { userId, email, role } with 24h expiry
4. Client stores token in localStorage
5. Client sends Authorization: Bearer <token> on all requests
6. Middleware verifies token on protected routes
7. 401 response redirects client to /login
8. Logout clears localStorage

Security: bcrypt 12 rounds, Helmet headers, rate limiting, CORS restrictions

---

## 📁 Folder Structure

```
leaddesk-ai/
  backend/
    prisma/
      schema.prisma     # DB schema
      seed.ts           # Seeder
    src/
      controllers/      # Business logic
      lib/              # Prisma + JWT utilities
      middleware/       # Auth + error handling
      routes/           # API routes
      services/         # AI service
      server.ts         # Entry point

  frontend/
    src/
      components/
        layout/         # Sidebar, AppLayout, ProtectedRoute
        dashboard/      # Dashboard widgets
        leads/          # Lead table components
        ui/             # Reusable primitives
      hooks/            # Custom hooks
      lib/              # Utilities
      pages/            # All 6 pages + 404
      services/         # API layer
      store/            # AuthContext
      types/            # TypeScript interfaces
      App.tsx           # Router
      main.tsx          # Entry point

  README.md
```

---

## 🌐 Deployment Steps

### Frontend -> Vercel
1. Push to GitHub
2. Vercel -> New Project -> Import repo
3. Root Directory: frontend, Framework: Vite
4. Env: VITE_API_URL=https://your-backend.render.com
5. Deploy

### Backend -> Render
1. Render -> New Web Service -> Connect GitHub
2. Root Directory: backend
3. Build: npm install && npx prisma generate && npm run build
4. Start: npm start
5. Add env vars: DATABASE_URL, JWT_SECRET, NODE_ENV=production, FRONTEND_URL

### Database -> Neon (Free PostgreSQL)
1. neon.tech -> Create Project
2. Copy connection string as DATABASE_URL
3. Run: npx prisma migrate deploy
4. Seed: npx ts-node prisma/seed.ts

---

## 🔑 Test Account

- Email: admin@leaddesk.ai
- Password: Admin@123
- Role: ADMIN

Auto-created by prisma/seed.ts

---

## 🔮 Future Improvements

1. Real AI Integration (OpenAI GPT-4 / Google Gemini)
2. Email Notifications (Resend / SendGrid)
3. Team Collaboration with lead assignment
4. Webhooks for Zapier/Make integrations
5. Mobile App (React Native)
6. Advanced Analytics (funnel, forecasting)
7. White-labelling per agency client
8. Lead Enrichment (LinkedIn / Clearbit)
9. A/B Testing for lead form variants
10. API Key authentication for external integrations

---

Built for [Digital Heroes Training Task](https://digitalheroesco.com)
