# Intern Backend Mock Server

A mock backend server built with Node.js, Express, TypeScript, Zod validation, and SQLite database. This server provides authentication and ticket management functionality.

## Features

- **User Authentication**

  - JWT-based authentication
  - Password hashing with bcrypt
  - Signup and login endpoints
  - Role-based access control (Admin/User)

- **Ticket Management**

  - Create, read, update, and delete tickets
  - Soft delete functionality
  - Status management (open, in-progress, closed)
  - User-specific and admin-wide ticket access
  - Sorting by createdAt/updatedAt (ascending/descending)
  - Filtering by status

- **Security**

  - All IDs are UUIDs
  - Password hashing
  - JWT tokens with expiration
  - Protected endpoints (except signup/login)
  - Permission-based operations

- **CORS Enabled**
  - Configured to allow all origins (`*`) for local development
  - Perfect for frontend interns to connect from any local project
  - Supports all common HTTP methods

## Tech Stack

- Node.js & Express
- TypeScript
- Zod (validation)
- SQLite (better-sqlite3)
- JWT (authentication)
- Bcrypt (password hashing)
- CORS (cross-origin resource sharing)

## Project Structure

```
src/
├── config/
│   └── database.ts         # Database connection and schema
├── middleware/
│   ├── auth.middleware.ts  # Authentication middleware
│   └── validation.middleware.ts # Zod validation middleware
├── models/
│   ├── user.model.ts       # User schemas and types
│   └── ticket.model.ts     # Ticket schemas and types
├── routes/
│   ├── auth.routes.ts      # Authentication routes
│   └── ticket.routes.ts    # Ticket routes
├── services/
│   ├── user.service.ts     # User business logic
│   └── ticket.service.ts   # Ticket business logic
├── scripts/
│   └── seed.ts            # Database seeding script
├── utils/
│   └── jwt.ts             # JWT utilities
└── index.ts               # Application entry point
```

## Setup

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Seed the database with default users:**

   ```bash
   npm run seed
   ```

   This creates:

   - **Admin User**: admin@example.com / admin123
   - **Normal User**: user@example.com / user123

3. **Start development server:**

   ```bash
   npm run dev
   ```

4. **Build for production:**
   ```bash
   npm run build
   npm start
   ```

## API Endpoints

### Authentication

#### POST /api/auth/signup

Create a new user account.

**Request:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**

```json
{
  "user": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "createdAt": "2024-01-01T00:00:00.000Z"
  },
  "token": "jwt-token"
}
```

#### POST /api/auth/login

Login with existing credentials.

**Request:**

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**

```json
{
  "user": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "createdAt": "2024-01-01T00:00:00.000Z"
  },
  "token": "jwt-token"
}
```

### Tickets

All ticket endpoints require authentication via Bearer token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

#### POST /api/tickets

Create a new ticket.

**Note:** All tickets are created with "open" status by default. Users cannot specify status on creation.

**Request:**

```json
{
  "title": "Bug Report",
  "description": "Found a bug in the application"
}
```

**Response:**

```json
{
  "id": "uuid",
  "title": "Bug Report",
  "description": "Found a bug in the application",
  "userId": "uuid",
  "status": "open",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z",
  "deletedAt": null
}
```

#### GET /api/tickets

Get tickets (user's own tickets or all tickets if admin).

**Note:** This endpoint returns tickets WITHOUT the `description` field to reduce payload size. Use `GET /api/tickets/:id` to get the full ticket with description.

**Query Parameters (Admin only):**

- `sortBy`: `createdAt` or `updatedAt` (default: `createdAt`)
- `sortOrder`: `asc` or `desc` (default: `desc`)
- `status`: `open`, `in-progress`, or `closed`

**Examples:**

```
GET /api/tickets
GET /api/tickets?sortBy=updatedAt&sortOrder=asc
GET /api/tickets?status=open
GET /api/tickets?sortBy=createdAt&sortOrder=desc&status=in-progress
```

**Response:**

```json
[
  {
    "id": "uuid",
    "title": "Bug Report",
    "userId": "uuid",
    "status": "open",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z",
    "deletedAt": null
  }
]
```

#### GET /api/tickets/:id

Get a specific ticket by ID with full details including description.

**Response:**

```json
{
  "id": "uuid",
  "title": "Bug Report",
  "description": "Found a bug in the application",
  "userId": "uuid",
  "status": "open",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z",
  "deletedAt": null
}
```

#### PUT /api/tickets/:id

Update a ticket.

**Note:** Regular users can only update `title` and `description`. Only admins can change the `status` field.

**Request (Regular User):**

```json
{
  "title": "Updated Title",
  "description": "Updated description"
}
```

**Request (Admin - can also change status):**

```json
{
  "title": "Updated Title",
  "description": "Updated description",
  "status": "in-progress"
}
```

#### DELETE /api/tickets/:id

Soft delete a ticket.

## Permissions

### Normal Users

- Can create tickets (always with "open" status)
- Can view their own tickets only
- Can update their own tickets (title and description only)
- **Cannot change ticket status**
- Can delete their own tickets only

### Admin Users

- Can create tickets
- Can view all tickets
- Can update any ticket (including status changes)
- **Only admins can change ticket status** (open → in-progress → closed)
- Can delete any ticket
- Can filter and sort tickets

## Database Schema

### Users Table

```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,              -- UUID
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  passwordHash TEXT NOT NULL,
  role TEXT NOT NULL,               -- 'admin' or 'user'
  createdAt TEXT NOT NULL
);
```

### Tickets Table

```sql
CREATE TABLE tickets (
  id TEXT PRIMARY KEY,              -- UUID
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  userId TEXT NOT NULL,             -- Foreign key to users
  status TEXT NOT NULL,             -- 'open', 'in-progress', 'closed'
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL,
  deletedAt TEXT,                   -- Soft delete timestamp
  FOREIGN KEY (userId) REFERENCES users(id)
);
```

## Development

The server runs on `http://localhost:14556` by default.

Health check endpoint: `GET /health`

**CORS Configuration**: The server is configured to accept requests from any origin (`*`), making it perfect for local development. Frontend interns can connect from any port or domain without CORS issues.

## Environment Variables

You can optionally set:

- `PORT`: Server port (default: 14556)
- `JWT_SECRET`: Secret key for JWT signing (default: 'your-secret-key-change-in-production')

## Notes

- All timestamps are stored in ISO 8601 format
- Soft delete is implemented for tickets (deletedAt field)
- JWT tokens expire after 24 hours
- Passwords require minimum 6 characters
- All IDs are UUIDs for better security and scalability
