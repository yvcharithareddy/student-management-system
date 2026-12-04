# Student Management System (MERN)

A full-stack Student Management System built with **MongoDB, Express.js, React (Vite) and Node.js**, with JWT authentication and role-based access for **Administrator, Teacher and Student**.

## What you get

| Role | Features |
|------|----------|
| **Admin** | Dashboard statistics, add/edit/delete teachers and students, create courses, assign a teacher and enrol students, view all assignments, enable or disable accounts |
| **Teacher** | Dashboard, view assigned students and update their contact info, take attendance per course and date with attendance percentages, add/edit/delete marks (auto grade), create/edit/delete assignments |
| **Student** | Dashboard, personal profile, attendance with percentage per course, marks and grades with course averages, enrolled courses, assignments and deadlines |

Also included: protected routes, RBAC middleware on every API route, password hashing (bcrypt), form validation and error handling, search, responsive layout.

## Requirements

* [Node.js](https://nodejs.org) 18 or newer
* MongoDB: either [MongoDB Community Server](https://www.mongodb.com/try/download/community) running locally, **or** a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

## Run it (VS Code)

1. Unzip and open the folder in VS Code (**File → Open Folder**), then open the terminal (**Ctrl + `**).
2. Install everything (root, server and client):
   ```bash
   npm run setup
   ```
3. Check `server/.env`. The default uses local MongoDB:
   ```
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/student_management
   JWT_SECRET=change_this_to_a_long_random_secret
   ```
   For Atlas, replace `MONGO_URI` with your connection string.
4. Load demo data (users, courses, attendance, marks, assignments):
   ```bash
   npm run seed
   ```
5. Start the API and the React app together:
   ```bash
   npm run dev
   ```
6. Open **http://localhost:5173**

### Demo logins

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@school.com | admin123 |
| Teacher | teacher@school.com | teacher123 |
| Student | student@school.com | student123 |

## Project structure

```
student-management-system/
├── package.json            # root scripts (setup, seed, dev)
├── server/
│   ├── server.js           # Express app + central error handler
│   ├── seed.js             # demo data
│   ├── config/db.js        # MongoDB connection
│   ├── middleware/auth.js  # JWT protect + role authorize
│   ├── models/             # User, Course, Attendance, Mark, Assignment
│   ├── routes/             # auth, users, courses, teacher, attendance, marks, assignments, dashboard
│   └── utils/helpers.js
└── client/
    ├── vite.config.js      # dev proxy: /api -> http://localhost:5000
    └── src/
        ├── App.jsx         # routes + role-protected routes
        ├── api.js          # axios instance with JWT interceptor
        ├── context/AuthContext.jsx
        ├── components/     # Layout (role-based sidebar), ui helpers
        └── pages/          # Login, Dashboard, Users, Courses, MyStudents,
                            # Attendance, Marks, Assignments, MyAttendance, MyMarks, Profile
```

## Data model

* **User**: name, email, password (hashed), role (`admin | teacher | student`), plus student fields (rollNo, className, guardianName, dob) and teacher fields (department, qualification)
* **Course**: name, code, description, `teacher` → User, `students` → [User]
* **Attendance**: `course` → Course, `student` → User, date, status (`present | absent | late`), unique per course + student + date
* **Mark**: `course`, `student`, examName, score, maxScore (percentage and grade are virtual fields)
* **Assignment**: `course`, title, description, dueDate

## REST API

| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/auth/login` | public |
| GET | `/api/auth/me` | any logged-in user |
| PUT | `/api/auth/profile`, `/api/auth/password` | any logged-in user |
| GET POST PUT DELETE | `/api/users` | admin |
| GET | `/api/courses` | all (filtered by role) |
| POST PUT DELETE | `/api/courses` | admin |
| GET | `/api/courses/:id/students` | admin, owning teacher |
| GET PUT | `/api/teacher/students` | teacher |
| GET POST | `/api/attendance`, `/api/attendance/summary` | teacher |
| GET | `/api/attendance/me` | student |
| GET POST PUT DELETE | `/api/marks` | teacher |
| GET | `/api/marks/me` | student |
| GET | `/api/assignments` | all (filtered by role) |
| POST PUT DELETE | `/api/assignments` | teacher |
| GET | `/api/dashboard` | all (different data per role) |

## Troubleshooting

* **"Could not connect to MongoDB"**: start MongoDB (`mongod`, or the MongoDB service) or use an Atlas URI in `server/.env`.
* **Login says "Invalid email or password"**: run `npm run seed` first.
* **Port already in use**: change `PORT` in `server/.env` and the proxy target in `client/vite.config.js`.
* **Teachers can't see students**: an admin must enrol students in the teacher's course (Admin → Courses → Edit).

## Production build

```bash
npm run build --prefix client    # outputs client/dist
npm start --prefix server
```
