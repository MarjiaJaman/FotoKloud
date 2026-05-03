# FotoKloud 📸

A cloud-based photo album application where users can upload, organise, and share photos with others. Built with React, Node.js/Express, MySQL, and MinIO — all wired together with Docker Compose.

---

## Features

- **Authentication** — Register, login, forgot/reset password (JWT-based)
- **Albums** — Create, browse, view, and delete photo albums
- **Image uploads** — Upload up to 20 images per album (stored in MinIO S3-compatible storage)
- **Sharing** — Share albums with other users by email with `view` or `edit` permissions; revoke shares at any time
- **User profiles** — Update display name, upload/remove a profile avatar
- **API docs** — Swagger UI at `/api/docs`

---

## Tech Stack

| Layer     | Technology                              |
|-----------|-----------------------------------------|
| Frontend  | React 19, Vite, React Router v6         |
| Backend   | Node.js, Express 5, Sequelize ORM       |
| Database  | MySQL 8                                 |
| Storage   | MinIO (S3-compatible object storage)    |
| Auth      | JWT, bcrypt                             |
| Infra     | Docker, Docker Compose                  |

---

## Project Structure

```
FotoKloud/
├── backend/              # Express API
│   ├── controllers/      # Route handlers
│   ├── middleware/       # Auth, upload middleware
│   ├── models/           # Sequelize models
│   ├── routes/           # API route definitions
│   ├── config/           # DB & Swagger config
│   ├── utils/            # Helpers
│   └── mysql-init/       # DB initialisation SQL
├── frontend/             # React + Vite app
│   └── src/
│       ├── pages/        # Route-level page components
│       ├── components/   # Shared UI components
│       ├── api/          # API client functions
│       ├── hooks/        # Custom React hooks
│       └── utils/        # Frontend utilities
├── nginx/                # Nginx config (production proxy)
└── docker-compose.yml
```

---

## Getting Started

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) and Docker Compose

### 1. Clone the repository

```bash
git clone https://github.com/MarjiaJaman/FotoKloud.git
cd FotoKloud
```

### 2. Configure environment

Copy and edit the backend environment file:

```bash
cp backend/.env.example backend/.env
```

Key variables to set in `backend/.env`:

```env
DB_HOST=mysql
DB_PORT=3306
DB_NAME=fotokloud
DB_USER=appuser
DB_PASS=apppassword

MINIO_ENDPOINT=minio
MINIO_PORT=9000
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
MINIO_BUCKET=fotokloud

JWT_SECRET=your_jwt_secret
```

### 3. Start the application

```bash
docker compose up --build
```

This starts four services:

| Service  | URL                            | Description              |
|----------|--------------------------------|--------------------------|
| Frontend | http://localhost:5173          | React dev server (HMR)   |
| Backend  | http://localhost:9000          | Express API              |
| MinIO UI | http://localhost:9101          | Object storage console   |
| MySQL    | localhost:3308                 | Database                 |

The database schema is automatically initialised from `backend/mysql-init/init.sql` on first run.

---

## API Overview

All API routes are prefixed with `/api`. Full interactive docs are available at:

```
http://localhost:9000/api/docs
```

### Auth — `/api/auth`

| Method | Endpoint                  | Description                     |
|--------|---------------------------|---------------------------------|
| POST   | `/auth/register`          | Register a new user             |
| POST   | `/auth/login`             | Login and receive a JWT token   |
| POST   | `/auth/forgot-password`   | Request a password reset token  |
| POST   | `/auth/reset-password`    | Reset password with token       |

### User — `/api/user`

| Method | Endpoint            | Description                         |
|--------|---------------------|-------------------------------------|
| GET    | `/user/profile`     | Get authenticated user's profile    |
| PUT    | `/user/profile`     | Update display name                 |
| POST   | `/user/avatar`      | Upload profile avatar               |
| DELETE | `/user/avatar`      | Remove profile avatar               |
| GET    | `/user/lookup`      | Look up a user by email             |

### Albums — `/api/albums`

| Method | Endpoint                          | Description                              |
|--------|-----------------------------------|------------------------------------------|
| GET    | `/albums`                         | List all albums (paginated)              |
| POST   | `/albums`                         | Create album and upload images           |
| GET    | `/albums/:id`                     | Get album with all images                |
| DELETE | `/albums/:id`                     | Delete album and its images              |
| POST   | `/albums/:id/images`              | Add images to an existing album          |
| DELETE | `/albums/:id/images/:imageId`     | Delete a single image                    |
| GET    | `/albums/shared`                  | List albums shared with the current user |
| GET    | `/albums/:id/shares`              | List shares for an album (owner only)    |
| POST   | `/albums/:id/shares`              | Share album with a user by email         |
| DELETE | `/albums/:id/shares/:userId`      | Revoke a share                           |

> All album and user endpoints require a `Bearer <token>` header.

---

## Database Schema

```
users     — id, name, email, password, reset_token, reset_token_expiry, created_at
albums    — id, user_id, title, cover_key, created_at
images    — id, album_id, user_id, filename, key, size, mime_type, created_at
```

---

## Development

To run individual services outside Docker:

**Backend**
```bash
cd backend
npm install
npm run dev     # nodemon with hot-reload
```

**Frontend**
```bash
cd frontend
npm install
npm run dev     # Vite dev server
```

---

## License

ISC
