# TaskFlow Pro - Quick Start Guide

A comprehensive task management system with role-based access control, built with React, Express.js, and PostgreSQL.

## Prerequisites

- Node.js 18+ 
- PostgreSQL database
- Git (optional)

## Installation

### 1. Get the Code

**Option A: Download from Replit**
- Click the three dots menu in Replit
- Select "Download as ZIP" 
- Extract to your desired location

**Option B: Git Clone**
```bash
git clone <repository-url>
cd taskflow-pro
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Database Setup

TaskFlow Pro supports two database options:

**Option A: SQLite (Easiest - No setup required)**
- Perfect for local development and testing
- Database file automatically created
- No external dependencies

**Option B: PostgreSQL (Production recommended)**
```bash
# Install PostgreSQL and create database
createdb taskflow_pro
```

**Or use a cloud provider:**
- [Neon](https://neon.tech) (recommended)
- [Supabase](https://supabase.com)
- [Railway](https://railway.app)

### 4. Environment Configuration

Create a `.env` file in the root directory:

**For SQLite (H2) - Local Development:**
```env
# Database Configuration
DB_TYPE=sqlite
SQLITE_DB_PATH=./data/taskflow.db

# JWT Secret (generate a secure random string)
JWT_SECRET=your-super-secure-jwt-secret-key-at-least-32-characters

# Development
NODE_ENV=development
```

**For PostgreSQL - Production:**
```env
# Database Configuration
DB_TYPE=postgresql
DATABASE_URL=postgresql://username:password@localhost:5432/taskflow_pro
PGHOST=localhost
PGPORT=5432
PGUSER=your_username
PGPASSWORD=your_password
PGDATABASE=taskflow_pro

# JWT Secret (generate a secure random string)
JWT_SECRET=your-super-secure-jwt-secret-key-at-least-32-characters

# Email Configuration (optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-specific-password

# Development
NODE_ENV=development
```

### 5. Initialize Database

**For SQLite:**
```bash
# Push database schema (SQLite)
DB_TYPE=sqlite drizzle-kit push --config=drizzle.sqlite.config.ts
```

**For PostgreSQL:**
```bash
# Push database schema (PostgreSQL)
npm run db:push
```

### 6. Start the Application

**SQLite/H2 Mode (Recommended for local development):**
```bash
# Using the start script
node start-sqlite.js

# Or with environment variable
DB_TYPE=sqlite tsx server/index.ts

# Or create a .env file with DB_TYPE=sqlite and run:
npm run dev
```

**PostgreSQL Mode:**
```bash
# Development mode (starts both backend and frontend)
npm run dev
```

The application will be available at: http://localhost:5000

## Default Login

- **Username:** `demo`
- **Password:** `123`
- **Role:** CTO (full access)

## Key Features

### User Roles
- **CTO**: Full system access and configuration
- **Manager**: Task creation, assignment, team oversight
- **Executor**: Task execution and progress updates  
- **Auditor**: Read-only access for monitoring

### Core Functionality
- Task creation and lifecycle management
- Kanban board with drag-and-drop
- Real-time progress tracking
- Activity logging and audit trails
- Email notifications for assignments
- Escalation management system
- Role-based access control

## Project Structure

```
taskflow-pro/
├── client/src/          # React frontend
├── server/              # Express.js backend
├── shared/              # Shared types and schema
├── package.json         # Dependencies and scripts
└── drizzle.config.ts    # Database configuration
```

## Available Scripts

**Development:**
```bash
npm run dev              # Start with PostgreSQL
node start-sqlite.js     # Start with SQLite/H2
npm run build           # Build for production
```

**Database Management:**
```bash
# PostgreSQL
npm run db:push         # Update PostgreSQL schema

# SQLite/H2
DB_TYPE=sqlite drizzle-kit push --config=drizzle.sqlite.config.ts  # Update SQLite schema
DB_TYPE=sqlite drizzle-kit generate --config=drizzle.sqlite.config.ts  # Generate SQLite migrations
DB_TYPE=sqlite drizzle-kit studio --config=drizzle.sqlite.config.ts    # Open database studio
```

## Production Deployment

### Build the Application
```bash
npm run build
```

### Environment Variables for Production
```env
NODE_ENV=production
DATABASE_URL=your-production-database-url
JWT_SECRET=your-production-jwt-secret
EMAIL_HOST=your-smtp-host
EMAIL_USER=your-email
EMAIL_PASS=your-email-password
```

### Deploy Options
- **Replit Deployments**: Click "Deploy" in Replit interface
- **Vercel**: Connect GitHub repo and deploy
- **Railway**: Deploy with database included
- **DigitalOcean App Platform**: Deploy with managed database

## Troubleshooting

### Database Connection Issues

**PostgreSQL:**
```bash
# Check database connection
psql $DATABASE_URL

# Recreate database schema
npm run db:push
```

**SQLite/H2:**
```bash
# Check if database file exists
ls -la data/

# Recreate database schema
DB_TYPE=sqlite drizzle-kit push --config=drizzle.sqlite.config.ts

# Remove database to start fresh
rm data/taskflow.db
```

### Port Already in Use
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9
```

### Missing Dependencies
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
```

## Development

### Adding New Features
1. Update database schema in `shared/schema.ts`
2. Run `npm run db:push` to update database
3. Add API routes in `server/routes.ts`
4. Create React components in `client/src/`

### Code Style
- TypeScript for type safety
- ESLint and Prettier configured
- Tailwind CSS for styling
- Shadcn/ui component library

## Support

For issues or questions:
1. Check console logs for errors
2. Verify environment variables are set correctly
3. Ensure database is accessible
4. Check that all dependencies are installed

---

**Built with React, Express.js, PostgreSQL, and Drizzle ORM**