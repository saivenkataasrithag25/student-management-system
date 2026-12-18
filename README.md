
# Student Management System

A full-stack Student Management System built using HTML, CSS, JavaScript, Node.js, Express.js, and MySQL. This application helps administrators efficiently manage student records, courses, registrations, and administrative activities.

## Features

### 1. Admin Authentication
- Secure admin login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected API routes.
- Logout functionality.

### 2. Dashboard
- Total students count.
- Total courses count.
- Active students count.
- Inactive students count.
- Course-wise enrollment chart.

### 3. Student Management
- Add new students.
- View all student records.
- Update student information.
- Delete student records.
- Search students by name, email, or phone.
- Filter students by course and status.
- Pagination support.
- View detailed student profiles.

### 4. Course Management
- Add new courses.
- View available courses.
- Update course information.
- Delete courses.
- Display student enrollment counts.
- Prevent deletion of courses with enrolled students.

### 5. Recent Registrations
- Display recently registered students.
- View registration dates.

### 6. Activity Logs
- Track student creation, updates, and deletion.
- Track course creation, updates, and deletion.
- View recent administrative activities.

### 7. CSV Export
- Export student records to CSV.
- Export course records to CSV.

### 8. Admin Profile
- View admin profile information.
- Update admin details.
- Change admin password.

### 9. User Interface
- Responsive dashboard.
- Mobile-friendly navigation.
- Sidebar navigation.
- Modal windows.
- Toast notifications.
- Responsive layouts for different screen sizes.

## Technologies Used

### Frontend
- HTML5
- CSS3
- JavaScript
- Chart.js

### Backend
- Node.js
- Express.js
- REST API

### Database
- MySQL
- mysql2

### Authentication and Security
- JSON Web Token (JWT)
- bcryptjs
- Input validation
- Protected API routes
- Basic login rate limiting

## Project Structure

```text
student-management-system/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   └── server.js
│
├── database/
│   ├── schema.sql
│   └── activity-logs.sql
│
├── frontend/
│   ├── index.html
│   ├── login.html
│   ├── style.css
│   ├── script.js
│   └── login.js
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Installation and Setup

### Prerequisites

Install the following software:

- Node.js
- npm
- MySQL Server
- Visual Studio Code (recommended)

### Step 1: Clone the Repository

```bash
git clone https://github.com/saivenkataasritha.g25/student-management-system.git
```

### Step 2: Navigate to the Project

```bash
cd Student-Management-System
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Configure MySQL

1. Start your MySQL server.
2. Create a database named `student_management`.
3. Import the SQL file located at `database/schema.sql`.
4. Configure your database credentials.

For an existing database, preserve your existing records and avoid dropping or recreating tables.

### Step 5: Configure Environment Variables

Create a `.env` file in the project root directory.

Add the following configuration:

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD
DB_NAME=student_management

JWT_SECRET=YOUR_LONG_RANDOM_SECRET
```

Replace the placeholder values with your actual MySQL credentials and a strong random JWT secret.

**Important:** Never upload your `.env` file to GitHub.

### Step 6: Start the Application

```bash
npm run dev
```

### Step 7: Open the Application

Open your browser and visit:

```text
http://localhost:5000
```

Log in using your existing administrator credentials.

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/login | Admin login |
| GET | /api/students | Get students |
| POST | /api/students | Add student |
| PUT | /api/students/:id | Update student |
| DELETE | /api/students/:id | Delete student |
| GET | /api/courses | Get courses |
| POST | /api/courses | Add course |
| PUT | /api/courses/:id | Update course |
| DELETE | /api/courses/:id | Delete course |
| GET | /api/admin/profile | Get admin profile |
| PUT | /api/admin/profile | Update admin profile |
| PUT | /api/admin/password | Change admin password |
| GET | /api/admin/activity | Get activity logs |
| GET | /api/admin/export/students | Export students |
| GET | /api/admin/export/courses | Export courses |

Protected endpoints require a valid JWT authentication token.

## Security Notes

- Passwords are hashed before storage.
- Protected routes require authentication.
- Basic login rate limiting is implemented.
- Input validation is performed on backend requests.
- Environment variables are used for sensitive configuration.
- JWT is currently stored in browser localStorage. For production, migrate to Secure, HttpOnly, SameSite cookies with appropriate CSRF protection.
- The current login rate limiter uses in-memory storage and should be replaced with shared storage for multi-instance deployments.

## Future Improvements

- Multiple administrator account management.
- Role-based access control.
- Secure HttpOnly cookie authentication.
- Email notifications.
- Student attendance management.
- Academic performance tracking.
- Deployment to a cloud hosting platform.

## Author

**Galla Sai Venkata Asritha**

B.Tech – Computer Science and Engineering

IIIT Sri City

GitHub: https://github.com/saivenkataasrithag25

## License

This project is created for educational and learning purposes.
