# Support Ticket System - Frontend

A React frontend application for managing support tickets, built with Vite, TypeScript, React Router, and TailwindCSS.

## Features

- User authentication (signup/login)
- Ticket management (create, read, update, delete)
- Role-based access (User/Admin)
- Ticket filtering and sorting
  - Admin: Server-side filtering and sorting
  - Users: Client-side filtering and sorting for their own tickets
- Responsive design with TailwindCSS
- Ticket details modal on click
- Form validation

## Tech Stack

- React 18
- TypeScript
- Vite
- React Router v6
- TailwindCSS (no pre-built components, custom styling)
- Fetch API (no external HTTP libraries like axios)
- React Context API for state management (no Redux/Zustand)

## Setup

1. Backend Setup (Server & Database)
First, install the dependencies and seed the database to create the admin and user accounts.

# Navigate to the backend folder
cd backend

# Install dependencies
npm install

# CRITICAL STEP: Seed the database with test users
npx ts-node src/scripts/seed.ts

# Start the backend server
npm run dev

The backend server will run on http://localhost:14556

2. Frontend Setup (User Interface)
Open a new terminal and set up the React frontend.

# Navigate to the frontend folder
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev

The frontend will run on http://localhost:5173

## Default Credentials

- Admin: admin@example.com / admin123
- User: user@example.com / user123

## Project Structure

```
src/
├── components/          # Reusable components
│   ├── FilterBar.tsx   # Filter and sort controls
│   ├── ProtectedRoute.tsx  # Route protection
│   ├── TicketCard.tsx  # Ticket card display
│   ├── TicketForm.tsx  # Create/Edit form
│   └── TicketModal.tsx # Ticket details modal
├── contexts/           # React contexts
│   └── AuthContext.tsx # Authentication context
├── pages/              # Page components
│   ├── Login.tsx      # Login page
│   ├── Signup.tsx     # Signup page
│   └── Tickets.tsx    # Tickets list page
├── services/           # API services
│   ├── api.ts         # Base API client
│   ├── auth.service.ts # Auth API calls
│   └── ticket.service.ts # Ticket API calls
├── types/              # TypeScript types
│   └── index.ts       # Type definitions
├── App.tsx            # Main app component
├── main.tsx           # Entry point
└── index.css          # Global styles (Tailwind)
```

## User Features

### Regular Users
- Sign up and login
- Create tickets (always with "open" status)
- View their own tickets only
- Edit their own tickets (title and description only)
- Delete their own tickets
- Filter tickets by status (client-side)
- Sort tickets by created/updated date (client-side)

### Admin Users
- All regular user features
- View all tickets from all users
- Edit any ticket (including status changes)
- Delete any ticket
- Filter tickets by status (server-side)
- Sort tickets by created/updated date (server-side)

## Development Notes

- All API calls use Fetch API (no axios or similar libraries)
- State management uses React Context API and hooks (useState, useEffect)
- No external UI component libraries - all components are custom built with TailwindCSS
- JWT tokens are stored in localStorage
- Protected routes redirect to login if not authenticated
