# TaskFlow Pro - Система управления задачами

## Overview

TaskFlow Pro is a task management system designed specifically for CTOs and their development teams. The application enables efficient task tracking, progress monitoring, and team collaboration through a modern web interface. It features real-time progress updates, status chain visualization, escalation management, and comprehensive activity logging. The system supports role-based access control with different permission levels for CTO, managers, executors, and auditors.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript, built using Vite for development and bundling
- **UI Components**: Shadcn/ui component library with Radix UI primitives for accessibility
- **Styling**: Tailwind CSS with CSS custom properties for theming and dark mode support
- **State Management**: TanStack Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation for type-safe form handling

### Backend Architecture
- **Runtime**: Node.js with Express.js REST API server
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Authentication**: JWT-based authentication with bcrypt for password hashing
- **Session Management**: Express sessions with database persistence
- **API Design**: RESTful endpoints with role-based access control middleware

### Database Schema
- **Primary Database**: PostgreSQL with Neon serverless hosting (production) or SQLite (local development)
- **Schema Management**: Drizzle migrations for version control
- **Database Options**: Configurable via DB_TYPE environment variable (postgresql/sqlite/h2)
- **Key Entities**: Users, Tasks, Statuses, Workflows, Comments, Activity Log, Escalations, Projects
- **Relationships**: Foreign key constraints with proper indexing for performance

### Authentication & Authorization
- **Authentication**: JWT tokens stored in localStorage with automatic refresh
- **Authorization**: Role-based access control (RBAC) with four user roles:
  - CTO: Full system access and configuration
  - Manager: Task creation, assignment, and team oversight
  - Executor: Task execution and progress updates
  - Auditor: Read-only access for monitoring
- **Security**: Password hashing with bcrypt, secure session management

### Real-time Features
- **Progress Updates**: Optimistic UI updates with immediate visual feedback
- **Activity Logging**: Immutable audit trail for all task operations
- **Status Chains**: Visual workflow representation with completion tracking

## External Dependencies

### Database Services
- **Neon**: Serverless PostgreSQL hosting with connection pooling
- **Connection**: WebSocket-based connections for serverless compatibility

### Email Services
- **Nodemailer**: SMTP email delivery for notifications
- **Configuration**: Environment-based email server settings (Gmail, custom SMTP)

### UI & Styling
- **Radix UI**: Accessible component primitives for complex UI elements
- **Lucide React**: Icon library for consistent iconography
- **Google Fonts**: Inter font family for typography
- **Font Awesome**: Additional icon support for legacy components

### Development Tools
- **Replit Integration**: Development environment optimization with error overlay and cartographer
- **TypeScript**: Full type safety across frontend and backend
- **ESBuild**: Fast production bundling for server-side code
- **PostCSS**: CSS processing with Tailwind and Autoprefixer

### Runtime Dependencies
- **Express Middleware**: CORS handling, JSON parsing, static file serving
- **Validation**: Zod schemas for runtime type validation
- **Date Handling**: date-fns for internationalized date formatting (Russian locale)
- **Class Utilities**: clsx and tailwind-merge for conditional styling