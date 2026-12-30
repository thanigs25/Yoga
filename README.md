# Vethathiri Yoga Centre — Management System

A full-stack, peaceful, and responsive web application built for **Vethathiri Yoga Centre** to manage student registrations, courses, and administrator operations with **React**, **Node.js + Express**, and **MongoDB Atlas**.

---

## Architecture Overview

```text
React Frontend (Vite + React Router + Axios)
        │  REST API (JSON + Bearer JWT for Admin routes)
        ▼
Node.js + Express Backend (Helmet, CORS, Rate Limiting, Validation)
        │  Mongoose ODM
        ▼
MongoDB Atlas (Admins & Students collections)
```

- **Public pages**: Home Page (with Vethathiri Maharishi portrait and course catalog) and Student Registration Form.
- **Protected Admin Console**: JWT-authenticated Dashboard (stats & recent registrations) and Student Management (search by name/mobile, view, add, edit, delete).
- **Security**: Passwords hashed with `bcryptjs` (12 salt rounds), JWT authentication, protected admin routes, backend validation via `express-validator`, `helmet`, strict `CORS`, rate limiting, and zero database credentials in frontend code.

---

## Folder Structure

```text
Yoga Class/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js                 # MongoDB Atlas connection manager
│   │   │   └── env.js                # Environment variable loader & validation
│   │   ├── constants/
│   │   │   └── courses.js            # Yoga courses catalog
│   │   ├── controllers/
│   │   │   ├── authController.js     # Admin login & profile
│   │   │   └── studentController.js  # CRUD + search + dashboard stats
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js     # JWT Bearer authentication guard
│   │   │   ├── errorHandler.js       # Global error & 404 handlers
│   │   │   └── validate.js           # express-validator error formatter
│   │   ├── models/
│   │   │   ├── Admin.js              # Admin schema & password hashing methods
│   │   │   └── Student.js            # Student schema & search indexes
│   │   ├── routes/
│   │   │   ├── authRoutes.js         # /api/auth/*
│   │   │   ├── courseRoutes.js       # /api/courses
│   │   │   └── studentRoutes.js      # /api/students/*
│   │   ├── scripts/
│   │   │   ├── seedAdmin.js          # Creates initial admin account
│   │   │   └── seedSampleStudents.js # Optional sample records
│   │   ├── validators/
│   │   │   ├── authValidators.js
│   │   │   └── studentValidators.js
│   │   ├── app.js                    # Express app assembly
│   │   └── server.js                 # Entry point & graceful shutdown
│   ├── .env.example
│   ├── render.yaml                   # Render deployment blueprint
│   └── package.json
├── frontend/
│   ├── public/
│   │   ├── images/
│   │   │   └── vethathiri-maharishi.jpg
│   │   └── favicon.svg
│   ├── src/
│   │   ├── api/                      # Axios client & API service modules
│   │   ├── components/
│   │   │   ├── common/               # Button, Card, Input, Select, Textarea, Modal, etc.
│   │   │   ├── dashboard/            # StatCard
│   │   │   ├── layout/               # Navbar, Footer, AdminLayout, ProtectedRoute
│   │   │   └── students/             # StudentForm, StudentTable, StudentModal, StudentViewModal
│   │   ├── context/
│   │   │   └── AuthContext.jsx       # Admin session management
│   │   ├── pages/                    # Home, Register, AdminLogin, Dashboard, Students, NotFound
│   │   ├── styles/                   # Design tokens, global styles & component styles
│   │   ├── utils/                    # Constants, formatters & validators
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── vercel.json                   # SPA rewrites (only used if frontend/ is deployed on its own)
│   └── vite.config.js
└── README.md
```

---

## REST API Endpoints

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/health` | Public | API health check |
| `GET` | `/api/courses` | Public | List available yoga courses |
| `POST` | `/api/auth/login` | Public | Admin login (returns JWT token) |
| `GET` | `/api/auth/me` | Admin JWT | Get signed-in admin profile |
| `POST` | `/api/students` | Public | Register a new student |
| `GET` | `/api/students/stats` | Admin JWT | Dashboard metrics & breakdown |
| `GET` | `/api/students` | Admin JWT | List students (`?search=&status=&page=&limit=`) |
| `GET` | `/api/students/export` | Admin JWT | Download all student details as an Excel-compatible CSV file |
| `GET` | `/api/students/:id` | Admin JWT | Get single student record |
| `PUT` | `/api/students/:id` | Admin JWT | Update student record |
| `DELETE` | `/api/students/:id` | Admin JWT | Delete student record |

---

## Local Setup

### 1. Configure MongoDB Atlas
1. Create a free cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and allow your IP address (or `0.0.0.0/0` for hosted backends).
3. Copy your connection string (`mongodb+srv://...`).

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Update `backend/.env` with your `MONGODB_URI`, a strong random `JWT_SECRET` (32+ chars), and initial `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

Seed the administrator account (and optional sample students):
```bash
npm run seed:admin
npm run seed:sample   # optional
```

Start the API server:
```bash
npm run dev
```
The backend runs at `http://localhost:5000`.

### 3. Frontend Setup
In a second terminal:
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Open `http://localhost:5173`. Vite proxies `/api` requests automatically to `http://localhost:5000`.

---

## Deployment Guide (Vercel: frontend + backend in one project)

The whole app deploys as **one Vercel project** from the repository root:

- `frontend/` is built with Vite and served as static files from `frontend/dist`.
- `api/index.js` is a Vercel serverless function that runs the Express app in `backend/src/app.js`.
- `vercel.json` sends `/api/*` to that function and every other path to `index.html` (React Router).

Because the frontend and API share one domain, the frontend calls `/api` directly: no CORS setup and no `VITE_API_BASE_URL` needed.

### Steps
1. Push this repository to GitHub and import it in Vercel.
2. In **Project Settings → General**, leave **Root Directory** empty (repository root) and **Framework Preset** as *Other*. The build and install commands come from `vercel.json`, so don't override them.
3. In **Project Settings → Environment Variables**, add:
   - `MONGODB_URI=<your MongoDB Atlas URI>`
   - `JWT_SECRET=<random secret, at least 32 characters>`
   - `JWT_EXPIRES_IN=8h` (optional)
   - `CLIENT_URL` is optional; only needed for extra origins such as a custom domain served from another host. The Vercel domains are allowed automatically.
4. In MongoDB Atlas → **Network Access**, allow `0.0.0.0/0`. Vercel functions have no fixed IP addresses.
5. Deploy, then check `https://<your-project>.vercel.app/api/health`.
6. Run `npm run seed:admin` once from `backend/` on your machine, with `backend/.env` pointing at the same Atlas database, to create the admin login.

> `backend/render.yaml` is kept only for anyone who wants to host the API on Render instead.

---

## Portrait Credit
The portrait of Vethathiri Maharishi (`frontend/public/images/vethathiri-maharishi.jpg`) is sourced from Wikimedia Commons (`File:2347_-_24_x_30_C_(1).jpg`).
