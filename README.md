# WorkForce Pro - Employee Management System (Phase 1)

Welcome to **WorkForce Pro**, a modern, full-stack Employee Management System built as the foundation for an HRMS SaaS platform.

This workspace contains two distinct modules:
- `/backend`: Node.js, Express, TypeScript, Prisma ORM, and PostgreSQL.
- `/frontend`: React, Vite, TypeScript, Tailwind CSS, and React Router.

---

## 1. Folder Structure

```
workforce-pro/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma      # Prisma Database schema models (User, Employee)
│   │   └── seed.ts            # Admin and employee mock database seed file
│   ├── src/
│   │   ├── config/
│   │   │   └── db.ts          # Centralized PrismaClient client initialization
│   │   ├── controllers/
│   │   │   ├── auth.controller.ts     # User sign-in, sign-up and session logic
│   │   │   └── employee.controller.ts # Directory audit and CRUD logic
│   │   ├── middleware/
│   │   │   ├── auth.middleware.ts     # JWT payload verifier & RBAC guards
│   │   │   ├── error.middleware.ts    # Centralized global JSON error responder
│   │   │   └── validation.middleware.ts # Zod middleware payload interceptor
│   │   ├── routes/
│   │   │   ├── auth.routes.ts         # User mount routes
│   │   │   └── employee.routes.ts     # Employee CRUD routes
│   │   ├── validators/
│   │   │   ├── auth.validator.ts      # Authentication Zod schemas
│   │   │   └── employee.validator.ts  # Employee payload Zod schemas
│   │   ├── scripts/
│   │   │   └── test-db.ts             # Direct PostgreSQL connection check script
│   │   ├── app.ts             # Express application configurations
│   │   └── index.ts           # HTTP server listener entrypoint
│   ├── .env                   # Server and DB environment variables
│   ├── tsconfig.json          # TypeScript compilation settings
│   └── package.json           # Node configuration and scripts
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── AppLayout.tsx         # Dashboard layout, Sidebar, and Top Navbar
    │   │   └── ProtectedRoute.tsx    # Session guard checking role permissions
    │   ├── context/
    │   │   └── AuthContext.tsx       # Auth status provider and localStore sync
    │   ├── pages/
    │   │   ├── admin/
    │   │   │   ├── Dashboard.tsx     # Stat counts, recent hires table
    │   │   │   ├── EmployeeDetails.tsx # Dossier details slide-out drawer
    │   │   │   ├── EmployeeForm.tsx  # Create/Update form validation
    │   │   │   └── EmployeeList.tsx  # Search, filters, delete and list index
    │   │   ├── employee/
    │   │   │   └── Profile.tsx       # Personal profile summary
    │   │   ├── Login.tsx             # Interactive Login panel
    │   │   └── Register.tsx          # Account registration panel
    │   ├── services/
    │   │   └── api.ts                # Intercepted Axios request instance
    │   ├── App.tsx                   # Central router mapping
    │   ├── index.css                 # Custom glassmorphism Tailwind styles
    │   └── main.tsx                  # React mounting DOM hook
    ├── index.html                    # Root index container
    ├── vite.config.ts                # Vite React compiler settings
    ├── tailwind.config.js            # Tailwind theme customized palette
    ├── postcss.config.js             # CSS post-compiler directives
    ├── tsconfig.json                 # TS settings
    └── package.json                  # React dev script list
```

---

## 2. Setup Instructions

Follow these steps to run the full-stack system locally.

### Prerequisites
- Node.js (v18.x or above recommended)
- PostgreSQL running locally on port `5432`

---

## 3. PostgreSQL Database Guide

### Step 1: Install PostgreSQL
- **Windows**: Download the interactive installer from the [PostgreSQL Official Website](https://www.postgresql.org/download/windows/) and follow installation prompts. Ensure you choose a default password (e.g., `postgres`).
- **Mac**: Install using Homebrew: `brew install postgresql` and start service: `brew services start postgresql`.
- **Linux**: Install using apt: `sudo apt install postgresql postgresql-contrib` and check running status: `sudo systemctl status postgresql`.

### Step 2: Create Database
Open your terminal or PGAdmin and create a database named `workforce_pro`:
```sql
CREATE DATABASE workforce_pro;
```

---

## 4. Backend Configurations

1. Open a terminal panel and navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Inspect/configure the environment variables inside [.env](file:///C:/Users/Shashank/.gemini/antigravity/scratch/workforce-pro/backend/.env):
   - Replace user and passwords in `DATABASE_URL` if they differ from `postgres`/`postgres`:
     ```env
     DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/workforce_pro?schema=public"
     ```
4. Perform database migration to establish schemas:
   ```bash
   npx prisma migrate dev --name init
   ```
5. Seed database with Admin user and 5 mock employees:
   ```bash
   npm run prisma:seed
   ```
6. Check database connection directly:
   ```bash
   npx ts-node src/scripts/test-db.ts
   ```
7. Start the backend development server:
   ```bash
   npm run dev
   ```
   The backend will run at: `http://localhost:5000`

---

## 5. Frontend Configurations

1. Open a new terminal panel and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   The app will open at: `http://localhost:5173`

---

## 6. Seed Accounts & Access Roles

The seeding script registers the following credentials for evaluation:

1. **System Administrator Account**:
   - **Email**: `admin@workforcepro.com`
   - **Password**: `Password123`
   - **Capabilities**: Can log in to the admin dashboard, list/filter/search employees, create, edit, delete employee profiles, and check aggregate metrics.

2. **Standard Employee Account**:
   - **Email**: `john.doe@workforcepro.com`
   - **Password**: `Password123`
   - **Capabilities**: Can log in to the employee dashboard, view their personal profile card, but are restricted/blocked from visiting admin panels.

---

## 7. Sample API Requests (REST Documentation)

### A. Authentication APIs

#### 1. Registration (`POST /api/auth/register`)
- **Body (JSON)**:
  ```json
  {
    "name": "Alex Mercer",
    "email": "alex.m@workforcepro.com",
    "password": "Password123",
    "confirmPassword": "Password123",
    "role": "EMPLOYEE"
  }
  ```
- **Response**: `{ success: true, token: "...", user: { ... } }`

#### 2. Sign In (`POST /api/auth/login`)
- **Body (JSON)**:
  ```json
  {
    "email": "admin@workforcepro.com",
    "password": "Password123"
  }
  ```
- **Response**: `{ success: true, token: "JWT_STRING_HERE", user: { ... } }`

#### 3. Get User Profile (`GET /api/auth/profile`)
- **Headers**: `Authorization: Bearer JWT_STRING_HERE`
- **Response**: `{ success: true, user: { name: "System Admin", email: "admin@workforcepro.com", role: "ADMIN" } }`

---

### B. Employee APIs

#### 1. Fetch Dashboard Stats (`GET /api/employees/stats`)
- **Headers**: `Authorization: Bearer ADMIN_JWT_TOKEN`
- **Response**: `{ success: true, stats: { total: 5, active: 4, inactive: 1, recent: [...] } }`

#### 2. Get Employee Directory (`GET /api/employees`)
- **Headers**: `Authorization: Bearer JWT_TOKEN`
- **Query Params**: `search=Jane`, `department=Engineering`, `status=Active`, `page=1`, `limit=10`
- **Response**: `{ success: true, data: [...], pagination: { ... } }`

#### 3. Register New Employee Profile (`POST /api/employees`)
- **Headers**: `Authorization: Bearer ADMIN_JWT_TOKEN`
- **Body (JSON)**:
  ```json
  {
    "fullName": "Sarah Connor",
    "email": "sarah.c@workforcepro.com",
    "phone": "+15559876",
    "department": "Engineering",
    "designation": "Staff Engineer",
    "joiningDate": "2026-06-18",
    "salary": 115000,
    "address": "45 Cyberdyne Way, Los Angeles, CA",
    "profilePhoto": "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150",
    "status": "Active"
  }
  ```

#### 4. Update Profile Details (`PUT /api/employees/:id`)
- **Headers**: `Authorization: Bearer ADMIN_JWT_TOKEN`
- **Body (JSON)**:
  ```json
  {
    "salary": 120000,
    "status": "Active"
  }
  ```

#### 5. Delete Employee (`DELETE /api/employees/:id`)
- **Headers**: `Authorization: Bearer ADMIN_JWT_TOKEN`
