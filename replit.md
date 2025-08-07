# STAR Solutions - Enterprise Portal

## Overview

STAR Solutions is a full-stack web application that serves as an enterprise portal providing access to various internal applications and services. The system supports both employee and customer dashboards with different authentication mechanisms - Active Directory for employees and traditional email/password for customers. It features ticket management, contact forms, and a centralized application launcher for internal tools.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript and Vite for development
- **UI Library**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query for server state and caching
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API endpoints under `/api` namespace
- **Session Management**: Express-session with in-memory storage
- **Authentication**: Dual authentication system supporting both AD and local users
- **Validation**: Zod schemas shared between frontend and backend

### Database & ORM
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Management**: Drizzle Kit for migrations
- **Connection**: Neon Database serverless PostgreSQL
- **Data Models**: Users, AD Users, Sessions, Tickets, and Application Links tables

### Authentication & Authorization
- **Employee Authentication**: Active Directory integration (with fallback mock for development)
- **Customer Authentication**: Traditional email/password with bcrypt hashing
- **Session Management**: Server-side sessions with role-based access control
- **Authorization**: Route-level protection based on user roles and types

### Application Integration
- **Ticket System**: Zammad integration for helpdesk functionality
- **External Applications**: Centralized launcher for internal tools (FleetDM, Portainer, Gitea, etc.)
- **Contact Forms**: Automated ticket creation from contact submissions

## External Dependencies

### Third-Party Services
- **Zammad**: Helpdesk and ticket management system
- **Active Directory**: Employee authentication and user management
- **Neon Database**: Serverless PostgreSQL hosting

### Development Tools
- **Replit**: Development environment with cartographer plugin
- **Vite**: Build tool and development server
- **PostCSS**: CSS processing with Tailwind and Autoprefixer

### UI/UX Libraries
- **Radix UI**: Accessible component primitives
- **Lucide React**: Icon library
- **Date-fns**: Date manipulation utilities
- **Embla Carousel**: Carousel component functionality

### Authentication & Security
- **Express Session**: Session management middleware
- **Connect PG Simple**: PostgreSQL session store
- **Bcrypt**: Password hashing (for customer accounts)

### Data & API Management
- **TanStack Query**: Server state management and caching
- **Zod**: Runtime schema validation
- **Drizzle Zod**: Database schema to Zod validation integration