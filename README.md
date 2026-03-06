# PrimeTrade Task Manager — REST API with Authentication & RBAC

A **scalable REST API** built with **Node.js, Express, and MongoDB** featuring JWT authentication, role-based access control, CRUD operations on tasks, Swagger documentation, and a modern frontend UI.

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** ≥ 18
- **MongoDB** running locally (default `mongodb://localhost:27017`)

### Installation

```bash
git clone <repo-url>
cd primetrade-backend-assignment
npm install
```

### Environment Variables

Copy `.env.example` or create a `.env` file:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/primetrade_tasks
JWT_SECRET=your_strong_secret_key
JWT_EXPIRE=7d
NODE_ENV=development
```

### Run

```bash
npm start        # production
npm run dev      # development with auto-reload
```

Open:
- **Frontend**: http://localhost:5000
- **API Docs (Swagger)**: http://localhost:5000/api-docs

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js 18+ |
| Framework | Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Validation | express-validator |
| Security | helmet, cors, express-rate-limit |
| API Docs | swagger-jsdoc + swagger-ui-express |
| Frontend | Vanilla HTML/CSS/JS |

---

## 🏗️ Project Structure

```
primetrade-backend-assignment/
├── server.js                     # Entry point
├── .env                          # Environment variables
├── package.json
├── public/                       # Frontend (served statically)
│   ├── index.html
│   ├── styles.css
│   └── app.js
└── src/
    ├── config/
    │   ├── db.js                 # MongoDB connection
    │   └── swagger.js            # Swagger/OpenAPI config
    ├── controllers/
    │   ├── authController.js     # Register, login, getMe
    │   └── taskController.js     # CRUD operations
    ├── middleware/
    │   ├── auth.js               # JWT protect + role authorize
    │   ├── errorHandler.js       # Centralized error handler
    │   └── validate.js           # express-validator runner
    ├── models/
    │   ├── User.js               # User schema (bcrypt, JWT)
    │   └── Task.js               # Task schema
    └── routes/v1/
        ├── authRoutes.js         # Auth endpoints
        └── taskRoutes.js         # Task endpoints
```

---

## 🔑 API Endpoints (v1)

### Authentication

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/v1/auth/register` | Public | Register a new user |
| POST | `/api/v1/auth/login` | Public | Login & get JWT |
| GET | `/api/v1/auth/me` | Protected | Get current user profile |
| GET | `/api/v1/auth/users` | Admin | List all users |

### Tasks

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/v1/tasks` | Protected | Get tasks (own for user, all for admin) |
| GET | `/api/v1/tasks/:id` | Protected | Get single task |
| POST | `/api/v1/tasks` | Protected | Create task |
| PUT | `/api/v1/tasks/:id` | Owner/Admin | Update task |
| DELETE | `/api/v1/tasks/:id` | Owner/Admin | Delete task |

**Query Parameters** for `GET /tasks`:
- `status` — `pending`, `in-progress`, `completed`
- `priority` — `low`, `medium`, `high`
- `sort` — field name (prefix with `-` for descending)
- `page` / `limit` — pagination

---

## 🗄️ Database Schema

### Users
| Field | Type | Details |
|-------|------|---------|
| name | String | Required, max 50 chars |
| email | String | Required, unique, validated |
| password | String | Hashed with bcrypt (12 rounds) |
| role | String | `user` (default) or `admin` |
| timestamps | Date | createdAt, updatedAt |

### Tasks
| Field | Type | Details |
|-------|------|---------|
| title | String | Required, max 100 chars |
| description | String | Optional, max 500 chars |
| status | String | `pending` / `in-progress` / `completed` |
| priority | String | `low` / `medium` / `high` |
| user | ObjectId | Reference to User |
| timestamps | Date | createdAt, updatedAt |

---

## 🔒 Security Features

- **Password Hashing** — bcrypt with 12 salt rounds
- **JWT Authentication** — signed tokens with configurable expiry
- **Role-Based Access** — middleware restricts routes to specific roles
- **Input Validation** — express-validator on all inputs
- **Input Sanitization** — trim + escape on string fields
- **Rate Limiting** — 100 requests per 15-minute window
- **Security Headers** — helmet middleware
- **CORS** — configured for cross-origin requests
- **Request Size Limiting** — 10KB body limit

---

## 📐 Scalability Notes

This project follows a **modular, scalable architecture** ready for production growth:

### Horizontal Scaling
- **Stateless JWT** — no server-side session state means any instance can handle any request
- **API Versioning** (`/api/v1/`) — new versions can be added without breaking existing clients

### Recommended Enhancements for Production
1. **Redis Caching** — cache frequently accessed data (task lists, user profiles) to reduce database load
2. **Microservices** — decompose into independent services (Auth Service, Task Service) communicating via message queues (RabbitMQ/Kafka)
3. **Load Balancing** — deploy behind Nginx or a cloud load balancer (AWS ALB) with multiple Node.js instances via PM2 cluster mode
4. **Docker** — containerize for consistent deployments:
   ```dockerfile
   FROM node:18-alpine
   WORKDIR /app
   COPY package*.json ./
   RUN npm ci --only=production
   COPY . .
   EXPOSE 5000
   CMD ["node", "server.js"]
   ```
5. **Database Indexing** — compound indexes on `{ user, status }` for fast filtered queries
6. **Logging** — structured logging with Winston/Pino shipped to an ELK stack
7. **CI/CD** — GitHub Actions for automated testing and deployment

---

## 📄 API Documentation

Interactive Swagger docs available at: **http://localhost:5000/api-docs**

---

## 📝 License

MIT
