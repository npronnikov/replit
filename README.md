# TaskFlow Pro - Task Management System

A comprehensive task management system with role-based access control, built with React, Express.js, and support for both PostgreSQL and SQLite databases.

## Quick Start

### 🚀 SQLite Mode (Recommended for local development)

1. **Clone and install:**
```bash
git clone <repo-url>
cd taskflow-pro
npm install
```

2. **Set up SQLite environment:**
```bash
# Create .env file
echo "DB_TYPE=sqlite
JWT_SECRET=your-secure-jwt-secret-at-least-32-chars
NODE_ENV=development" > .env
```

3. **Initialize database:**
```bash
DB_TYPE=sqlite drizzle-kit push --config=drizzle.sqlite.config.ts
```

4. **Start application:**
```bash
node start-sqlite.js
```

5. **Access application:**
- Open http://localhost:5000
- Login: `demo` / `123` (CTO role)

### 🐘 PostgreSQL Mode (Production)

1. **Set up PostgreSQL environment:**
```bash
# Create .env file
echo "DB_TYPE=postgresql
DATABASE_URL=postgresql://user:pass@localhost:5432/taskflow
JWT_SECRET=your-secure-jwt-secret-at-least-32-chars
NODE_ENV=development" > .env
```

2. **Initialize database:**
```bash
npm run db:push
```

3. **Start application:**
```bash
npm run dev
```

## Features

- **Task Management**: Create, assign, track tasks with progress monitoring
- **Role-Based Access**: CTO, Manager, Executor, Auditor roles
- **Kanban Board**: Visual task workflow management
- **Activity Logging**: Complete audit trail for all operations
- **Escalation System**: Automatic escalation for overdue tasks
- **Email Notifications**: Assignment and status change alerts
- **Real-time Updates**: Optimistic UI with immediate feedback

## Database Options

| Database | Use Case | Setup | Performance |
|----------|----------|-------|-------------|
| SQLite | Local development, demos | Zero setup | Fast for single-user |
| PostgreSQL | Production, teams | Requires setup | Optimized for concurrent users |

## Documentation

- [Detailed Setup Guide](quickstart.md) - Complete installation and configuration
- [API Documentation](server/routes.ts) - REST API endpoints
- [Database Schema](shared/schema.ts) - Data model and relationships

## Technology Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, Shadcn/ui
- **Backend**: Node.js, Express.js, JWT authentication
- **Database**: PostgreSQL (Neon) or SQLite with Drizzle ORM
- **Development**: Vite, TSX, ES modules

---

Built with ❤️ using modern web technologies