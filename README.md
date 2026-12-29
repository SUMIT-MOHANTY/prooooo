# 📝 Todo Application

[![CI Status](https://github.com/${{ github.repository_owner }}/${{ github.event.repository.name }}/actions/workflows/ci.yml/badge.svg)](https://github.com/${{ github.repository_owner }}/${{ github.event.repository.name }}/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Docker Images](https://img.shields.io/badge/docker-ready-blue.svg)](https://github.com/${{ github.repository_owner }}/${{ github.event.repository.name }}/packages)

A modern, full-stack task management application built with Spring Boot and React. Features a clean REST API, responsive UI, Docker containerization, and comprehensive test coverage.

<p align="center">
  <img src="docs/assets/app-screenshot.png" alt="Todo App Screenshot" width="800"/>
</p>

---

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Quick Start](#quick-start)
- [Architecture](#architecture)
- [API Documentation](#api-documentation)
- [Development](#development)
- [Testing](#testing)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

---

## ✨ Features

- ✅ **Task Management**: Create, read, update, and delete tasks
- 🔍 **Search & Filter**: Search tasks by title and filter by completion status
- 📱 **Responsive Design**: Mobile-friendly UI built with React
- 🔗 **RESTful API**: Clean, well-documented API endpoints
- 🐳 **Docker Ready**: Full containerization with Docker Compose
- 🧪 **Test Coverage**: Unit, integration, and E2E tests
- 🔒 **Security**: Input validation and secure error handling

---

## 🛠️ Tech Stack

| Layer | Technology | Version |
|-------|------------|---------|
| **Frontend** | React | 18.x |
| **Frontend Build** | Vite | 5.x |
| **Frontend Testing** | Vitest + Playwright | 1.x |
| **Backend** | Spring Boot | 3.2.x |
| **Backend Language** | Java | 17 |
| **Database** | PostgreSQL | 15 |
| **Database (Test)** | H2 | - |
| **Build Tool** | Maven | - |
| **Reverse Proxy** | Nginx | Alpine |
| **Container** | Docker + Docker Compose | - |

---

## 🚀 Quick Start

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) 20.10+
- [Docker Compose](https://docs.docker.com/compose/install/) 2.0+

### One-Command Setup

```bash
# Clone the repository
git clone <repository-url>
cd todo-app

# Run the setup script
./scripts/setup-local.sh
```

### Manual Setup

```bash
# 1. Clone and navigate
git clone <repository-url>
cd todo-app

# 2. Create environment file
cp .env.example .env

# 3. Start all services
docker-compose up -d

# 4. Access the application
# Frontend: http://localhost
# Backend API: http://localhost/api
# API Health: http://localhost/api/actuator/health
```

### Verify Installation

```bash
# Check service health
curl http://localhost/api/actuator/health

# Expected output:
# {"status":"UP","components":{"db":{"status":"UP"},...}}
```

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client (Browser)                          │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Nginx (Port 80)                            │
│  ┌─────────────────┐  ┌─────────────────────────────────────┐  │
│  │ Static Assets   │  │ Proxy /api/* → Backend             │  │
│  │ (React Build)   │  │                                     │  │
│  └─────────────────┘  └─────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
              ┌───────────────┴───────────────┐
              ▼                               ▼
┌─────────────────────────┐     ┌─────────────────────────────┐
│   Frontend (React)      │     │   Backend (Spring Boot)    │
│   - Vite Build          │     │   - Port 8080              │
│   - TypeScript          │     │   - REST API               │
│   - React Router        │     │   - JPA/Hibernate          │
└─────────────────────────┘     └──────────────┬──────────────┘
                                               │
                                               ▼
                                ┌─────────────────────────────┐
                                │   PostgreSQL (Port 5432)    │
                                │   - Tasks Table           │
                                │   - Flyway Migrations     │
                                └─────────────────────────────┘
```

For detailed architecture documentation, see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

---

## 📚 API Documentation

### Base URL

```
http://localhost/api
```

### Endpoints Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | List all tasks |
| POST | `/api/tasks` | Create a new task |
| GET | `/api/tasks/{id}` | Get task by ID |
| PUT | `/api/tasks/{id}` | Update task (full) |
| PATCH | `/api/tasks/{id}` | Update task (partial) |
| DELETE | `/api/tasks/{id}` | Delete task |

### Query Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `completed` | boolean | Filter by completion status |
| `search` | string | Search in title (case-insensitive) |

### API Examples

#### Create a Task

```bash
curl -X POST http://localhost/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Buy groceries",
    "description": "Milk, eggs, and bread",
    "completed": false
  }'
```

**Response (201 Created):**
```json
{
  "id": 1,
  "title": "Buy groceries",
  "description": "Milk, eggs, and bread",
  "completed": false,
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T10:30:00Z"
}
```

#### List All Tasks

```bash
curl http://localhost/api/tasks
```

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "title": "Buy groceries",
    "description": "Milk, eggs, and bread",
    "completed": false,
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
]
```

#### Filter by Completion Status

```bash
# Completed tasks
curl "http://localhost/api/tasks?completed=true"

# Pending tasks
curl "http://localhost/api/tasks?completed=false"
```

#### Search Tasks

```bash
curl "http://localhost/api/tasks?search=groceries"
```

#### Update a Task

```bash
# Full update (PUT)
curl -X PUT http://localhost/api/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Buy groceries",
    "description": "Updated list: Milk, eggs, bread, and cheese",
    "completed": true
  }'

# Partial update (PATCH) - toggle completion
curl -X PATCH http://localhost/api/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{
    "completed": true
  }'
```

#### Delete a Task

```bash
curl -X DELETE http://localhost/api/tasks/1
```

### Error Responses

All errors follow [RFC 7807](https://tools.ietf.org/html/rfc7807) (Problem Details):

```json
{
  "type": "https://api.todo.com/errors/validation",
  "title": "Invalid Request",
  "status": 400,
  "detail": "Validation failed for one or more fields",
  "instance": "/api/tasks",
  "errors": [
    {
      "field": "title",
      "message": "Title is required and cannot be blank"
    }
  ]
}
```

### Validation Rules

| Field | Rules |
|-------|-------|
| `title` | Required, 1-200 characters, cannot be blank |
| `description` | Optional, max 2000 characters |
| `completed` | Optional, defaults to `false` |

---

## 💻 Development

### Backend Development

```bash
cd backend

# Run tests
mvn test

# Run application locally (requires PostgreSQL)
mvn spring-boot:run

# Build JAR
mvn clean package
```

### Frontend Development

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Run unit tests
npm run test:unit

# Run E2E tests
npm run test:e2e

# Build for production
npm run build
```

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `POSTGRES_DB` | Database name | `todo_db` |
| `POSTGRES_USER` | Database user | `todo_user` |
| `POSTGRES_PASSWORD` | Database password | - |
| `SERVER_PORT` | Backend server port | `8080` |
| `VITE_API_URL` | Frontend API URL | `http://localhost:8080/api` |

Copy `.env.example` to `.env` and customize as needed.

---

## 🧪 Testing

### Test Coverage

| Test Type | Framework | Location |
|-----------|-----------|----------|
| **Backend Unit** | JUnit 5 | `backend/src/test/java/**` |
| **Backend Integration** | Spring Boot Test | `backend/src/test/java/**` |
| **Frontend Unit** | Vitest | `frontend/src/**/*.test.tsx` |
| **E2E** | Playwright | `frontend/e2e/**` |

### Running Tests

```bash
# Backend tests
cd backend && mvn test

# Frontend unit tests
cd frontend && npm run test:unit

# E2E tests (requires running services)
cd frontend && npm run test:e2e

# All tests with Docker Compose
docker-compose -f docker-compose.test.yml up --abort-on-container-exit
```

---

## 🚢 Deployment

### Docker Images

Images are automatically built and published to GitHub Container Registry on tag push:

```bash
# Pull images
docker pull ghcr.io/<owner>/todo-app/backend:latest
docker pull ghcr.io/<owner>/todo-app/frontend:latest
```

### Production Deployment

1. Update environment variables in `.env`
2. Change default passwords
3. Configure SSL/TLS certificates
4. Enable database backups
5. Set up monitoring

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for detailed deployment guide.

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow existing code style
- Write tests for new features
- Update documentation as needed
- Ensure CI checks pass

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- React Team for the amazing frontend framework
- Spring Boot Team for the robust backend framework
- Docker for containerization technology

---

<p align="center">
  Built with ❤️ using Spring Boot and React
</p>
