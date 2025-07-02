# Loan Calculator Application

## Overview

This is a full-stack loan calculator web application built with React, TypeScript, Express.js, and Drizzle ORM. The application provides comprehensive loan calculation features including monthly payment calculations, amortization schedules, bank comparisons, and currency conversion capabilities.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS with shadcn/ui component library
- **State Management**: React hooks with TanStack Query for server state
- **Routing**: Wouter (lightweight React router)
- **Build Tool**: Vite with custom configuration for development and production
- **UI Components**: Radix UI primitives with custom styling via shadcn/ui

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Session Storage**: PostgreSQL-based session store using connect-pg-simple
- **API Design**: RESTful endpoints with JSON responses

### Database Architecture
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema**: Type-safe schema definitions with Zod validation
- **Storage**: In-memory storage implementation for development with interface for PostgreSQL production use

## Key Components

### Data Models
- **Users**: Basic user authentication with username/password
- **Banks**: Financial institution data with interest rates, fees, and loan limits
- **Loan Calculations**: Saved loan calculation history with user association

### Core Features
1. **Loan Calculator**: Calculate monthly payments, total interest, and payoff time
2. **Amortization Schedule**: Detailed payment breakdown over loan term
3. **Bank Comparison**: Compare loan offers from different financial institutions
4. **Currency Conversion**: Multi-currency support with real-time conversion rates
5. **Results Visualization**: Charts and graphs for loan data analysis

### UI Components
- Responsive design with mobile-first approach
- Comprehensive form handling with React Hook Form
- Interactive charts using Recharts library
- Modal dialogs for detailed results display
- Toast notifications for user feedback

## Data Flow

1. **User Input**: Loan parameters entered through validated forms
2. **Calculation Engine**: Client-side loan calculations with mathematical formulas
3. **Bank Data**: Server provides bank information filtered by user's country
4. **Currency Conversion**: API endpoint for real-time currency exchange
5. **Data Persistence**: Optional saving of calculations to database
6. **Results Display**: Comprehensive visualization of loan analysis

## External Dependencies

### Frontend Dependencies
- **UI Framework**: React, shadcn/ui, Radix UI
- **Data Fetching**: TanStack Query for server state management
- **Charts**: Recharts for data visualization
- **Forms**: React Hook Form with Zod validation
- **Styling**: Tailwind CSS, class-variance-authority for component variants

### Backend Dependencies
- **Database**: Neon serverless PostgreSQL with Drizzle ORM
- **Validation**: Zod for runtime type checking
- **Session Management**: Express sessions with PostgreSQL store

### Development Tools
- **Build**: Vite for frontend, esbuild for backend bundling
- **TypeScript**: Full type safety across the stack
- **Development**: Hot module replacement and runtime error overlay

## Deployment Strategy

### Development Environment
- Vite dev server with HMR for frontend development
- tsx for running TypeScript server with hot reloading
- In-memory storage for rapid development iteration

### Production Build
- Frontend: Vite builds optimized bundle to `dist/public`
- Backend: esbuild creates single ESM bundle in `dist`
- Database: Drizzle migrations applied via `drizzle-kit push`

### Environment Configuration
- Database URL required via `DATABASE_URL` environment variable
- Separate development and production configurations
- Static file serving in production mode

## Changelog
- July 02, 2025. Initial setup

## User Preferences

Preferred communication style: Simple, everyday language.