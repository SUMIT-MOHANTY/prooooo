# Todo Application - Architecture Documentation

## Overview

This document describes the architecture of the Todo Application, a full-stack task management system built with a **Modular Monolith** pattern.

## Table of Contents

1. [System Context](#system-context)
2. [Container Architecture](#container-architecture)
3. [Component Architecture](#component-architecture)
4. [Data Flow](#data-flow)
5. [Technology Decisions](#technology-decisions)
6. [Deployment Architecture](#deployment-architecture)

---

## System Context

### C4 Context Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│                      ┌─────────────────┐                        │
│                      │                 │                        │
│    ┌───────────┐     │   Todo App      │     ┌───────────┐      │
│    │           │     │                 │     │           │      │
│    │  User     │◄────│  (Web System)   │────►│  Admin    │      │
│    │  (Task    │     │                 │     │  (Manage  │      │
│    │  Manager) │     │                 │     │  Tasks)   │      │
│    │           │     │                 │     │           │      │
│    └───────────┘     └─────────────────┘     └───────────┘      │
│                             │                                   │
│                             │                                   │
│                             ▼                                   │
│                      ┌──────────────┐                          │
│                      │ PostgreSQL   │                          │
│                      │ Database     │                          │
│                      └──────────────┘                          │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Users and Roles

| User Type | Description | Capabilities |
|-----------|-------------|--------------|
| **Task Manager** | Regular user managing personal tasks | Create, read, update, delete, search, filter tasks |
| **Administrator** | System administrator | Full task management, system monitoring via Actuator |

---

## Container Architecture

### C4 Container Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                                   User                                       │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      │ HTTPS (Port 80)
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                              Nginx Container                                 │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │                        Nginx Reverse Proxy                            │  │
│  │  ┌──────────────────┐  ┌─────────────────────────────────────────┐   │  │
│  │  │                  │  │                                         │   │  │
│  │  │ Static Assets     │  │ API Proxy                             │   │  │
│  │  │ (index.html,      │  │ /api/* → Backend:8080                  │   │  │
│  │  │  JS, CSS, images) │  │ Health Checks                         │   │  │
│  │  │                  │  │ Gzip Compression                        │   │  │
│  │  │                  │  │ Security Headers                        │   │  │
│  │  └──────────────────┘  └─────────────────────────────────────────┘   │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────┬────────────────────────────────────┘
                                         │
              ┌──────────────────────────┴──────────────────────────┐
              │                                                     │
              ▼                                                     ▼
┌──────────────────────────────┐                      ┌─────────────────────────┐
│    Frontend Container        │                      │   Backend Container     │
│  ┌────────────────────────┐  │                      │  ┌───────────────────┐  │
│  │                        │  │                      │  │                   │  │
│  │  React Single-Page     │  │    REST API (JSON)   │  │ Spring Boot App   │  │
│  │  Application           │◄─┼──────────────────────┼─►│                   │  │
│  │                        │  │                      │  │ - REST Controllers │  │
│  │ - React 18            │  │ HTTP/1.1             │  │ - Service Layer   │  │
│  │ - React Router DOM    │  │                      │  │ - Repository Layer │  │
│  │ - TypeScript          │  │                      │  │ - Validation      │  │
│  │ - Vite Build          │  │                      │  │ - Exception Handling│  │
│  │                        │  │                      │  │                   │  │
│  └────────────────────────┘  │                      │  └─────────┬─────────┘  │
└──────────────────────────────┘                      │            │            │
                                                    │            ▼            │
                                                    │  ┌───────────────────┐  │
                                                    │  │                   │  │
                                                    │  │ Actuator Endpoints │  │
                                                    │  │ /actuator/health   │  │
                                                    │  │ /actuator/info     │  │
                                                    │  │ /actuator/metrics  │  │
                                                    │  │                   │  │
                                                    │  └───────────────────┘  │
                                                    └────────────┬──────────────┘
                                                                 │
                                                                 │ JDBC
                                                                 ▼
                                                    ┌─────────────────────────┐
                                                    │   Database Container    │
                                                    │  ┌───────────────────┐  │
                                                    │  │                   │  │
                                                    │  │ PostgreSQL 15     │  │
                                                    │  │                   │  │
                                                    │  │ - tasks table     │  │
                                                    │  │ - Flyway migrations│  │
                                                    │  │ - Persistent volume │  │
                                                    │  │                   │  │
                                                    │  └───────────────────┘  │
                                                    └─────────────────────────┘
```

### Container Responsibilities

| Container | Responsibility | Port | Technology |
|-----------|---------------|------|------------|
| **Nginx** | Static file serving, API reverse proxy, SSL termination | 80 | Nginx Alpine |
| **Frontend** | React SPA build output (served by Nginx) | - | React + Vite |
| **Backend** | REST API, business logic, data persistence | 8080 | Spring Boot |
| **Database** | Data storage, queries, migrations | 5432 | PostgreSQL 15 |

---

## Component Architecture

### Backend Components

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          Spring Boot Application                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                        Presentation Layer                            │   │
│  │  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐    │   │
│  │  │ TaskController  │  │GlobalException  │  │ WebConfig       │    │   │
│  │  │                 │  │Handler          │  │ (CORS)          │    │   │
│  │  │ - GET /api/tasks│  │                 │  │                 │    │   │
│  │  │ - POST /api/...│  │ - RFC 7807      │  │                 │    │   │
│  │  │ - Exception     │  │   Error Format  │  │                 │    │   │
│  │  │   Handling      │  │                 │  │                 │    │   │
│  │  └────────┬────────┘  └─────────────────┘  └─────────────────┘    │   │
│  └───────────┼──────────────────────────────────────────────────────────┘   │
│              │                                                              │
│              ▼                                                              │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                        Service Layer                                 │   │
│  │  ┌───────────────────────────────────────────────────────────────┐   │   │
│  │  │                     TaskService                               │   │   │
│  │  │                                                               │   │   │
│  │  │  - createTask(TaskRequestDTO) → TaskResponseDTO               │   │   │
│  │  │  - getAllTasks() → List<TaskResponseDTO>                      │   │   │
│  │  │  - getTaskById(Long) → TaskResponseDTO                        │   │   │
│  │  │  - updateTask(Long, TaskRequestDTO) → TaskResponseDTO         │   │   │
│  │  │  - patchTask(Long, TaskPatchDTO) → TaskResponseDTO            │   │   │
│  │  │  - deleteTask(Long)                                           │   │   │
│  │  │  - searchTasks(String) → List<TaskResponseDTO>              │   │   │
│  │  │  - filterByCompletion(Boolean) → List<TaskResponseDTO>        │   │   │
│  │  │                                                               │   │   │
│  │  └───────────────────────────────────────────────────────────────┘   │   │
│  └───────────────────────────────────┬─────────────────────────────────┘   │
│                                      │                                      │
│                                      ▼                                      │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                       Data Access Layer                              │   │
│  │  ┌───────────────────────────────────────────────────────────────┐   │   │
│  │  │                  TaskRepository                                │   │   │
│  │  │                  (Spring Data JPA)                             │   │   │
│  │  │                                                               │   │   │
│  │  │  - JpaRepository<Task, Long>                                  │   │   │
│  │  │  - findByCompleted(Boolean): List<Task>                       │   │   │
│  │  │  - findByTitleContainingIgnoreCase(String): List<Task>         │   │   │
│  │  │                                                               │   │   │
│  │  └───────────────────────────────────────────────────────────────┘   │   │
│  │                                                                       │   │
│  │  ┌───────────────────────────────────────────────────────────────┐   │   │
│  │  │                      Task Entity                               │   │   │
│  │  │                                                               │   │   │
│  │  │  - id: Long                                                   │   │   │
│  │  │  - title: String                                              │   │   │
│  │  │  - description: String                                        │   │   │
│  │  │  - completed: Boolean                                         │   │   │
│  │  │  - createdAt: Instant                                         │   │   │
│  │  │  - updatedAt: Instant                                         │   │   │
│  │  │  - @PrePersist, @PreUpdate Lifecycle Callbacks                │   │   │
│  │  │                                                               │   │   │
│  │  └───────────────────────────────────────────────────────────────┘   │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                        DTO Layer                                     │   │
│  │  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐    │   │
│  │  │ TaskRequestDTO  │  │TaskResponseDTO  │  │ Validation      │    │   │
│  │  │                 │  │                 │  │ Constraints     │    │   │
│  │  │ - title         │  │ - id            │  │                 │    │   │
│  │  │ - description   │  │ - title         │  │ - @NotBlank     │    │   │
│  │  │ - completed     │  │ - description   │  │ - @Size         │    │   │
│  │  │                 │  │ - completed     │  │                 │    │   │
│  │  │                 │  │ - createdAt     │  │                 │    │   │
│  │  │                 │  │ - updatedAt     │  │                 │    │   │
│  │  └─────────────────┘  └─────────────────┘  └─────────────────┘    │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Frontend Components

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           React Application                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                      Router Layer                                    │   │
│  │  ┌───────────────────────────────────────────────────────────────┐   │   │
│  │  │            React Router (BrowserRouter)                        │   │   │
│  │  │                                                               │   │   │
│  │  │   /              → TaskList (Home page)                       │   │   │
│  │  │   /tasks/new     → TaskForm (Create task)                     │   │   │
│  │  │   /tasks/:id/edit → TaskForm (Edit task)                      │   │   │
│  │  │   *              → NotFound                                     │   │   │
│  │  │                                                               │   │   │
│  │  └───────────────────────────────────────────────────────────────┘   │   │
│  └───────────────────────────────────┬─────────────────────────────────┘   │
│                                      │                                      │
│                                      ▼                                      │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                      Page Components                                 │   │
│  │  ┌───────────────┐  ┌───────────────┐  ┌───────────────────────┐   │   │
│  │  │ TaskList      │  │ TaskForm      │  │ NotFound              │   │   │
│  │  │               │  │               │  │                       │   │   │
│  │  │ - Displays    │  │ - Create/Edit │  │ - 404 fallback        │   │   │
│  │  │   task list   │  │   task form   │  │                       │   │   │
│  │  │ - Search      │  │ - Validation  │  │                       │   │   │
│  │  │ - Filter      │  │ - Submit      │  │                       │   │   │
│  │  │ - Pagination  │  │               │  │                       │   │   │
│  │  └───────────────┘  └───────────────┘  └───────────────────────┘   │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                     Shared UI Components                             │   │
│  │  ┌───────────┐  ┌───────────┐  ┌───────────┐  ┌─────────────────┐   │   │
│  │  │ Layout    │  │ Navbar    │  │ Toast     │  │ Task Components │   │   │
│  │  │           │  │           │  │           │  │                 │   │   │
│  │  │ - App     │  │ - Nav     │  │ - Success │  │ - TaskItem      │   │   │
│  │  │   shell   │  │   links   │  │ - Error   │  │ - TaskFilter    │   │   │
│  │  │           │  │           │  │ - Info    │  │ - SearchBar     │   │   │
│  │  └───────────┘  └───────────┘  └───────────┘  └─────────────────┘   │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                      Custom Hooks                                    │   │
│  │  ┌───────────────────────────────────────────────────────────────┐   │   │
│  │  │                    useTasks Hook                               │   │   │
│  │  │                                                               │   │   │
│  │  │  State Management:                                            │   │   │
│  │  │  - tasks: Task[]                                              │   │   │
│  │  │  - loading: boolean                                           │   │   │
│  │  │  - error: Error | null                                        │   │   │
│  │  │  - filters: TaskFilters                                       │   │   │
│  │  │                                                               │   │   │
│  │  │  Operations:                                                  │   │   │
│  │  │  - fetchTasks(), createTask(), updateTask(),                │   │   │
│  │  │    deleteTask(), searchTasks(), filterTasks()                 │   │   │
│  │  │                                                               │   │   │
│  │  └───────────────────────────────────────────────────────────────┘   │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                      API Client Layer                                │   │
│  │  ┌───────────────────────────────────────────────────────────────┐   │   │
│  │  │                  apiClient (axios-like)                      │   │   │
│  │  │                                                               │   │   │
│  │  │  - request(method, endpoint, data?)                          │   │   │
│  │  │  - Error handling                                             │   │   │
│  │  │  - Base URL configuration                                     │   │   │
│  │  │                                                               │   │   │
│  │  │  Base URL: /api                                              │   │   │
│  │  │  Proxy: Nginx → Backend:8080                                 │   │   │
│  │  │                                                               │   │   │
│  │  └───────────────────────────────────────────────────────────────┘   │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Data Flow

### Create Task Flow

```
┌────────┐     ┌────────────────┐     ┌──────────────┐     ┌─────────────┐
│  User  │     │    Nginx     │     │   Backend    │     │  Database   │
└───┬────┘     └───────┬────────┘     └──────┬───────┘     └─────────────┘
    │                  │                      │                │
    │ 1. POST /api/tasks│                     │                │
    │  {"title":"Buy"} │                     │                │
    │─────────────────►│                     │                │
    │                  │ 2. Proxy request     │                │
    │                  │────────────────────►│                │
    │                  │                      │ 3. Validate DTO │
    │                  │                      │───────────────┤
    │                  │                      │                │
    │                  │                      │ 4. Create Task │
    │                  │                      │───────────────►│
    │                  │                      │                │
    │                  │                      │ 5. Return Task │
    │                  │                      │◄───────────────│
    │                  │                      │                │
    │                  │ 6. Return 201 Created│                │
    │                  │◄─────────────────────│                │
    │ 7. Display task  │                      │                │
    │◄─────────────────│                      │                │
    │                  │                      │                │
```

---

## Technology Decisions

### Backend

| Decision | Choice | Rationale |
|------------|--------|-----------|
| **Framework** | Spring Boot 3.2 | Mature ecosystem, auto-configuration, production-ready |
| **Language** | Java 17 | LTS version, records, pattern matching |
| **Data Access** | Spring Data JPA | Reduced boilerplate, repository pattern |
| **Database** | PostgreSQL | ACID compliance, JSON support, battle-tested |
| **Database (Test)** | H2 | In-memory, fast, no external dependencies |
| **Validation** | Jakarta Validation | Declarative validation, RFC 7807 error format |
| **Build Tool** | Maven | Widely used, great IDE support |

### Frontend

| Decision | Choice | Rationale |
|------------|--------|-----------|
| **Framework** | React 18 | Virtual DOM, hooks, ecosystem |
| **Language** | TypeScript | Type safety, better IDE support |
| **Build Tool** | Vite | Fast HMR, modern ES modules |
| **Routing** | React Router 6 | Declarative routing, lazy loading |
| **Testing** | Vitest + Playwright | Fast unit tests + real browser E2E |
| **State** | React Hooks | No external lib needed for this scale |

### Infrastructure

| Decision | Choice | Rationale |
|------------|--------|-----------|
| **Container** | Docker | Portable, consistent environments |
| **Orchestration** | Docker Compose | Multi-container local development |
| **Reverse Proxy** | Nginx | High performance, static file serving |
| **CI/CD** | GitHub Actions | Native integration, free tier |

---

## Deployment Architecture

### Production Deployment

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         Production Environment                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                        Load Balancer                                 │   │
│  │                      (Cloud Provider)                                │   │
│  └─────────────────────────┬───────────────────────────────────────────┘   │
│                            │                                               │
│              ┌─────────────┴───────────────┐                               │
│              │                             │                               │
│              ▼                             ▼                               │
│  ┌───────────────────┐         ┌───────────────────┐                       │
│  │  Nginx Instance 1 │         │  Nginx Instance 2 │                       │
│  │  (Zone A)         │         │  (Zone B)         │                       │
│  └─────────┬─────────┘         └─────────┬─────────┘                       │
│            │                             │                                 │
│            └─────────────┬───────────────┘                                 │
│                          │                                                 │
│                          ▼                                                 │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                    Docker Swarm / Kubernetes                        │   │
│  │                                                                     │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐          │   │
│  │  │ Backend Pod  │  │ Backend Pod  │  │  Backend Pod     │          │   │
│  │  │   (Replica)  │  │   (Replica)  │  │   (Replica)      │          │   │
│  │  └──────────────┘  └──────────────┘  └──────────────────┘          │   │
│  │                                                                     │   │
│  │  ┌─────────────────────────────────────────────────────────────┐     │   │
│  │  │              PostgreSQL Cluster                              │     │   │
│  │  │  ┌────────┐    ┌────────┐    ┌────────┐                    │     │   │
│  │  │  │ Primary │◄──►│ Standby│◄──►│ Standby│                    │     │   │
│  │  │  └────────┘    └────────┘    └────────┘                    │     │   │
│  │  └─────────────────────────────────────────────────────────────┘     │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Security Considerations

1. **Container Security**
   - Non-root users in containers
   - Minimal base images (Alpine)
   - Health checks for all services

2. **Network Security**
   - Internal Docker network for service communication
   - Only Nginx exposed to external
   - Database not accessible externally

3. **Application Security**
   - Input validation on all endpoints
   - CORS configured for allowed origins
   - Security headers via Nginx

---

## Further Reading

- [API Documentation](../README.md#api-documentation)
- [Development Guide](../README.md#development)
- [Deployment Guide](./DEPLOYMENT.md) (if exists)
