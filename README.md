# To-Do Task Management (Full Stack)

A beginner-friendly task app with **React (Vite)**, **Express**, **MongoDB Atlas**, and **JWT** authentication.

- **Admin (company):** log in, create tasks, assign workers by email or MongoDB ID, see all tasks (pending / completed) and which worker completed each task.
- **Worker:** log in, see assigned tasks, mark them completed.

---

## Project layout

```
vibe_fs/
├── backend/
│   ├── server.js
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   ├── User.js
│   │   └── Task.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── taskRoutes.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── taskController.js
│   ├── middleware/
│   │   └── auth.js
│   └── scripts/
│       └── seedUsers.js
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   ├── vercel.json
│   └── src/
│       ├── index.js
│       ├── index.css
│       ├── App.js
│       ├── App.css
│       ├── api.js
│       ├── pages/
│       │   ├── Login.js
│       │   ├── AdminDashboard.js
│       │   └── UserDashboard.js
│       └── components/
│           ├── Layout.js
│           └── ProtectedRoute.js
└── README.md
```

---

## Prerequisites

- **Node.js** 18 or newer ([nodejs.org](https://nodejs.org))
- A **MongoDB Atlas** cluster (free tier is fine) — see [MongoDB Atlas](#mongodb-atlas-setup) below

---

## Step-by-step local setup

### 1. MongoDB Atlas

1. Create a cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. **Database Access:** create a database user (username + password).
3. **Network Access:** add `0.0.0.0/0` for development (tighten this for production).
4. Click **Connect** → **Drivers** and copy the connection string.
5. Replace `<password>` with your user’s password and set a database name, e.g.  
   `mongodb+srv://USER:PASSWORD@cluster.xxxxx.mongodb.net/todo_app?retryWrites=true&w=majority`

### 2. Backend

```bash
cd backend
copy .env.example .env
```

Edit **`.env`**:

| Variable        | Purpose                                      |
|----------------|-----------------------------------------------|
| `MONGODB_URI`  | Your Atlas connection string                  |
| `JWT_SECRET`   | Any long random string (used to sign tokens)  |
| `PORT`         | Optional; default `5000`                      |

Install and seed sample users:

```bash
npm install
npm run seed
```

Start the API:

```bash
npm run dev
```

You should see `MongoDB connected` and `Server listening on port 5000`.

**Sample accounts** (created by `npm run seed`):

| Email             | Password  | Role   |
|-------------------|-----------|--------|
| `admin@gmail.com` | `admin123`| admin  |
| `user@gmail.com`  | `user123` | worker |

### 3. Frontend

Open a **new terminal**:

```bash
cd frontend
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

- The dev server **proxies** `/api` to `http://localhost:5000`, so you do **not** need `VITE_API_URL` for local development.

Log in as admin or worker and try creating and completing tasks.

---

## API reference

Base URL (local): `http://localhost:5000`  
All task routes require header: `Authorization: Bearer <token>` (returned from login).

### `GET /api/health`

Health check. No auth.

**Response:** `{ "ok": true }`

---

### `POST /api/auth/login`

**Body (JSON):**

```json
{
  "email": "admin@gmail.com",
  "password": "admin123"
}
```

**Response:** `token`, `user` (`id`, `name`, `email`, `role`).

---

### `POST /api/tasks/create`

**Auth:** Admin only.

**Body (JSON):**

```json
{
  "title": "Ship report",
  "description": "Due Friday",
  "assignedTo": "user@gmail.com"
}
```

`assignedTo` can be a **worker’s email** or their **MongoDB `_id`** string.

**Response:** Created task with populated `assignedTo` (`name`, `email`).

---

### `GET /api/tasks`

**Auth:** Logged-in user.

- **Admin:** all tasks (newest first).
- **Worker:** only tasks assigned to them.

**Response:** Array of tasks; each includes `assignedTo` (populated for admin with `name`, `email`, `role`).

---

### `PUT /api/tasks/:id/complete`

**Auth:** Worker only; worker must be the assignee.

**Response:** Updated task with `status: "completed"` and `completedAt` set.

---

## Environment variables (summary)

### Backend (Render / local)

| Variable           | Description |
|--------------------|-------------|
| `MONGODB_URI`      | Atlas connection string |
| `JWT_SECRET`       | Secret for JWT signing |
| `PORT`             | Set automatically on Render |
| `ALLOWED_ORIGINS`  | Optional: comma-separated frontend URLs for CORS (e.g. `https://your-app.vercel.app`) |

### Frontend (Vercel / production build)

| Variable        | Description |
|-----------------|-------------|
| `VITE_API_URL`  | Public URL of your backend **without** trailing slash, e.g. `https://your-api.onrender.com` |

Leave `VITE_API_URL` empty for **local** dev (Vite proxy handles `/api`).

---

## Deployment

### MongoDB Atlas (production)

- Use the same steps as local, with a strong database user password.
- In **Network Access**, either allow your Render outbound IPs or use `0.0.0.0/0` only if you accept the tradeoff (Atlas still requires username + password).

### Backend — Render

1. Push this repo to GitHub (or connect Render to your repo).
2. **New** → **Web Service** → connect the repo.
3. **Root directory:** `backend`
4. **Build command:** `npm install`
5. **Start command:** `npm start`
6. **Environment** on Render:
   - `MONGODB_URI` = your Atlas URI  
   - `JWT_SECRET` = a long random string  
   - `ALLOWED_ORIGINS` = your Vercel URL, e.g. `https://your-app.vercel.app`
7. Deploy. Note the service URL, e.g. `https://your-api.onrender.com`.

**First deploy:** run the seed **once** against the same database. Options:

- From your machine: point `backend/.env` `MONGODB_URI` at production Atlas and run `npm run seed`, or  
- Use Render **Shell** (if available) or a one-off script.

### Frontend — Vercel

1. **New Project** → import the repo.
2. **Root directory:** `frontend`
3. **Framework:** Vite  
4. **Environment variable:** `VITE_API_URL` = `https://your-api.onrender.com` (your Render URL, no trailing slash).
5. Deploy.

After deploy, ensure Render’s `ALLOWED_ORIGINS` includes your exact Vercel production URL (scheme + host, no path).

---

## Troubleshooting

| Issue | What to check |
|--------|----------------|
| `MONGODB_URI is not set` | `.env` in `backend` folder, variable name exact |
| CORS errors in browser | `ALLOWED_ORIGINS` on Render matches your Vercel URL |
| API 404 on Vercel | `VITE_API_URL` set at **build** time; redeploy after changing it |
| Login fails after seed | Run `npm run seed` again only if users missing; check email/password |
| Worker cannot complete | Task must be assigned to that worker’s account |

---

## Tech stack

- **Frontend:** React 18, React Router, Vite, plain CSS (navy + white theme).
- **Backend:** Express, Mongoose, bcryptjs, jsonwebtoken, cors, dotenv.
- **Database:** MongoDB Atlas.

License: use freely for learning and projects.
