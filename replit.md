# WorkReport - Jira/Asana Work Reports SaaS

## Overview

WorkReport is a SaaS application that generates professional PDF work reports from Jira and Asana tickets. Users can connect their project management accounts, search for tickets within date ranges, select specific items, and generate downloadable PDF reports. The application uses a credit-based system where each report generation costs one credit.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, built using Vite
- **Routing**: Wouter for client-side navigation
- **State Management**: TanStack React Query for server state and caching
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming (light/dark mode support)
- **Design System**: Modern SaaS dashboard pattern inspired by Linear/Vercel with Inter font and JetBrains Mono for timestamps

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Design**: RESTful endpoints under `/api` prefix
- **PDF Generation**: jsPDF with jspdf-autotable for creating work reports
- **Development Server**: Vite middleware integration for hot module replacement

### Data Storage
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Location**: `shared/schema.ts` for shared type definitions
- **Current Storage**: In-memory storage implementation (`MemStorage`) with interface abstraction (`IStorage`) for easy database migration
- **Database Ready**: Drizzle config points to PostgreSQL via `DATABASE_URL` environment variable

### Key Data Models
- **Users**: Stores credentials, credit balance, and connection tokens for Jira/Asana
- **Reports**: Tracks generated reports with platform, ticket count, and timestamps
- **JiraTicket/AsanaTask**: Interface types for ticket data from external APIs

### Authentication
- Session-based authentication pattern with a default demo user for development
- User connection state stored for Jira (email, domain, API token) and Asana (access token)

### Build System
- Development: `tsx` for TypeScript execution with Vite dev server
- Production: esbuild bundles server code, Vite builds client assets
- Output: `dist/` directory with `index.cjs` server and `public/` static files

## External Dependencies

### Project Management Integrations
- **Jira**: REST API integration using email + domain + API token authentication
- **Asana**: Personal access token authentication

### UI Component Libraries
- **Radix UI**: Full primitive component suite (dialog, dropdown, tabs, etc.)
- **shadcn/ui**: Pre-styled component layer with New York style variant
- **Lucide React**: Icon library
- **react-icons**: Additional icons (Jira/Asana brand icons)

### Utility Libraries
- **date-fns**: Date formatting and manipulation
- **zod**: Schema validation for API requests
- **drizzle-zod**: Zod schema generation from Drizzle tables
- **class-variance-authority**: Component variant management
- **embla-carousel-react**: Carousel functionality
- **react-day-picker**: Calendar date selection
- **vaul**: Drawer component
- **cmdk**: Command palette

### Development Tools
- **Replit Plugins**: Runtime error overlay, cartographer, dev banner
- **TypeScript**: Strict mode with path aliases (`@/`, `@shared/`)