# o2h TaskPortal - Mini Project Management Portal

A premium and elegant Full-Stack Project Management Portal designed to manage tasks with visual excellence. This application supports task tracking, status updates, user authentication, search filters, sorting, dashboard metrics, and a dynamic dark mode.

Developed with a Node.js + Express backend, Sequelize ORM (supporting SQLite and MySQL), and a React.js (Vite) frontend styled with custom glassmorphism Vanilla CSS.

---

## Technical Features

### Frontend (React)
- **Glassmorphic UI**: High-contrast, premium, responsive layout with modern typography.
- **Interactive Metrics**: Real-time counter of total, pending, in-progress, and completed tasks.
- **Search & Filter controls**: Query tasks by titles (debounced to save API bandwidth) and status filters.
- **Ordering**: Toggle tasks sorting by creation timestamps (Newest first or Oldest first).
- **Pagination**: Supports clean page navigation (6 items per page grid).
- **Dark Mode**: Smooth-transitioning dark theme toggle persisted in LocalStorage.
- **Input Validation**: Custom, friendly error indicators (Title required, Description min 20 characters).

### Backend (Node.js + Express)
- **Database Portability (Sequelize)**: SQLite configured by default for instant setup, MySQL compatible.
- **JWT Authentication**: User endpoints protection using JSON Web Tokens (JWT).
- **Secure Passwords**: Password encryption via `bcryptjs` hashing.
- **Unit Testing**: 100% test coverage for auth and tasks endpoints using `Jest` and `Supertest`.

---

## Directory Structure

```
02h-project-root/
├── backend/
│   ├── config/          # DB connection configuration (Sequelize)
│   ├── controllers/     # Route logic (Auth, Tasks)
│   ├── middleware/      # JWT protection middleware
│   ├── models/          # Sequelize schemas (User, Task)
│   ├── routes/          # API endpoint routes
│   ├── tests/           # Unit testing suite (Jest)
│   ├── .env             # Active environment settings
│   ├── server.js        # Express bootstrap
│   └── package.json     # Backend dependencies
│
├── frontend/
│   ├── public/          # Static assets
│   ├── src/
│   │   ├── components/  # Navbar, DashboardStats, TaskCard
│   │   ├── pages/       # AuthPage, DashboardPage, AddTaskPage
│   │   ├── services/    # api.js fetch wrapper
│   │   ├── App.jsx      # State hub / page router
│   │   ├── index.css    # Custom variables & styling system
│   │   └── main.jsx     # Vite entry point
│   ├── vite.config.js   # Vite server proxy settings
│   └── package.json     # Frontend dependencies
│
└── README.md
```

---

## Setup & Running Instructions

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org/) installed (v16.0.0+ recommended).

### 2. Backend Setup
Navigate to the `backend` directory, install packages, and start the API server:
```bash
cd backend
npm install
npm start
```
*Note: A local SQLite file `database.sqlite` will be created automatically. You do not need to configure any MySQL credentials to run the app.*

#### (Optional) Switching to MySQL
To connect to a MySQL server instead:
1. Make sure your MySQL service is running.
2. Edit `backend/.env` (or copy `.env.example` to `.env`):
   ```env
   PORT=5000
   JWT_SECRET=supersecretjwtkey12345!
   DB_DIALECT=mysql
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=yourpassword
   DB_NAME=project_management_db
   DB_PORT=3306
   ```
3. Create the database `project_management_db` in your MySQL database instance.
4. Restart the backend server. Sequelize will automatically synchronize models and create the tables.

### 3. Frontend Setup
Open a separate terminal window, navigate to the `frontend` directory, install dependencies, and start the development server:
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser to view the application.

---

## Running Unit Tests
A full test suite is included in the backend directory. To run it:
```bash
cd backend
npm run test
```
*Note: Running tests will automatically spin up an isolated in-memory SQLite database, execute mock tests, and tear down the connection. Your active database will remain untouched.*

---

## Assumptions Made
1. **Scope of Tasks**: Task creation is scoped to individual logged-in users. A user will only see, edit, or delete tasks they created themselves.
2. **Search Logic**: Task title searches are case-insensitive and match partial strings (e.g., searching "test" will match "Unit Testing").
3. **Database Portability**: Using SQLite as the out-of-the-box default ensures the evaluator can instantly run the project without manual MySQL configuration, while still showcasing strict SQL design.

---

## API Documentation

### Public Authentication Endpoints
- **Register User**
  - **Method**: `POST`
  - **Path**: `/api/auth/register`
  - **Body**: `{ "email": "user@example.com", "password": "securepassword" }`
  - **Success Response (201)**: `{ "id": "uuid", "email": "user@example.com", "token": "jwt_token_string" }`

- **Login User**
  - **Method**: `POST`
  - **Path**: `/api/auth/login`
  - **Body**: `{ "email": "user@example.com", "password": "securepassword" }`
  - **Success Response (200)**: `{ "id": "uuid", "email": "user@example.com", "token": "jwt_token_string" }`

### Protected Task Endpoints (Requires `Authorization: Bearer <JWT_Token>`)
- **Get Tasks (with filters, search, pagination, and sorting)**
  - **Method**: `GET`
  - **Path**: `/api/tasks`
  - **Query Params**:
    - `status`: Filter by `Pending`, `In Progress`, `Completed`, or `All` (default)
    - `search`: Filter titles matching this search query
    - `sort`: `DESC` (newest first, default) or `ASC` (oldest first)
    - `page`: Page index (default: `1`)
    - `limit`: Number of items per page (default: `6`)
  - **Success Response (200)**:
    ```json
    {
      "tasks": [
        {
          "id": 1,
          "title": "Build Login Page",
          "description": "Create a responsive login page for users.",
          "status": "Pending",
          "createdAt": "2026-06-19T16:00:00.000Z",
          "updatedAt": "2026-06-19T16:00:00.000Z"
        }
      ],
      "totalItems": 1,
      "totalPages": 1,
      "currentPage": 1
    }
    ```

- **Create Task**
  - **Method**: `POST`
  - **Path**: `/api/tasks`
  - **Body**: `{ "title": "Build Login Page", "description": "Create a responsive login page for users.", "status": "Pending" }`
  - **Validation rules**: Title is required, description must be $\ge 20$ characters.
  - **Success Response (201)**: Created task object.

- **Update Task Status**
  - **Method**: `PUT`
  - **Path**: `/api/tasks/:id`
  - **Body**: `{ "status": "Completed" }`
  - **Success Response (200)**: Updated task object.

- **Delete Task**
  - **Method**: `DELETE`
  - **Path**: `/api/tasks/:id`
  - **Success Response (200)**: `{ "message": "Task deleted successfully" }`

- **Get Task Statistics**
  - **Method**: `GET`
  - **Path**: `/api/tasks/stats`
  - **Success Response (200)**: `{ "total": 5, "pending": 2, "inProgress": 1, "completed": 2 }`
