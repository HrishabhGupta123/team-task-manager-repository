# TaskFlow - Team Task Manager

A full-stack web application for team task management with role-based access control (Admin/Member). Create projects, assign tasks, and track progress collaboratively.

## Live Demo

**Live URL:** [https://web-production-edec7.up.railway.app]  
**GitHub Repo:** [https://github.com/HrishabhGupta123/team-task-manager-repository]

## Features

- **Authentication** - Signup/Login with JWT-based sessions
- **Role-Based Access Control** - Admin and Member roles with different permissions
- **Project Management** - Create, edit, and delete projects with team members
- **Task Management** - Create, assign, update status, set priorities and due dates
- **Team Collaboration** - Add/remove members, view team performance stats
- **Dashboard** - Overview of tasks, status breakdown, overdue items
- **Responsive Design** - Works on desktop and mobile

## Tech Stack

### Backend
- **Node.js** + **Express.js** - REST API server
- **MongoDB** + **Mongoose** - Database with data modeling
- **JWT** - Authentication & authorization
- **bcryptjs** - Password hashing
- **express-validator** - Input validation

### Frontend
- **React 18** - UI library
- **React Router v6** - Client-side routing
- **Tailwind CSS** - Utility-first styling
- **Axios** - HTTP client
- **Lucide React** - Icons
- **date-fns** - Date formatting
- **React Hot Toast** - Notifications
- **Vite** - Build tool

### Deployment
- **Railway** - Full-stack hosting

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/auth/users` | Get all users |

### Projects
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/projects` | Get user's projects |
| POST | `/api/projects` | Create project |
| GET | `/api/projects/:id` | Get project details |
| PUT | `/api/projects/:id` | Update project |
| DELETE | `/api/projects/:id` | Delete project |
| POST | `/api/projects/:id/members` | Add member |
| DELETE | `/api/projects/:id/members/:userId` | Remove member |

### Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks/project/:projectId` | Get project tasks |
| GET | `/api/tasks/my-tasks` | Get user's assigned tasks |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard` | Get dashboard stats |

### Teams
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/teams/members` | Get team members |
| GET | `/api/teams/stats` | Get team statistics |

## Role-Based Access Control

### Admin
- Create/edit/delete projects
- Add/remove team members
- Create/edit/delete any task
- Full project management

### Member
- View assigned projects
- Create tasks
- Edit/update own tasks
- Change task status

## Local Development

### Prerequisites
- Node.js >= 18
- MongoDB (local or Atlas)

### Setup

```bash
# Clone the repo
git clone <your-repo-url>
cd team-task-manager

# Install dependencies
npm run install:all

# Create .env file
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret

# Run development servers
npm run dev
```

The app runs at `http://localhost:5173` (frontend) and `http://localhost:5000` (API).

## Deployment on Railway

### Steps:

1. **Create a Railway account** at [railway.app](https://railway.app)

2. **Create a new project** and add a MongoDB plugin (or use MongoDB Atlas)

3. **Connect your GitHub repo** to Railway

4. **Set environment variables** in Railway dashboard:
   ```
   MONGO_URI=mongodb+srv://<your-atlas-uri>
   JWT_SECRET=<your-secret-key>
   NODE_ENV=production
   ```

5. **Deploy** - Railway will automatically build and deploy

6. The app will be available at your Railway-assigned URL

### Environment Variables Required:
| Variable | Description |
|----------|-------------|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key for JWT tokens |
| `NODE_ENV` | Set to `production` |
| `PORT` | Auto-set by Railway |

## Project Structure

```
team-task-manager/
├── server/
│   ├── index.js          # Express server entry
│   ├── models/           # Mongoose models
│   │   ├── User.js
│   │   ├── Project.js
│   │   └── Task.js
│   ├── routes/           # API routes
│   │   ├── auth.js
│   │   ├── projects.js
│   │   ├── tasks.js
│   │   ├── dashboard.js
│   │   └── teams.js
│   └── middleware/
│       └── auth.js       # JWT & RBAC middleware
├── client/
│   ├── src/
│   │   ├── main.jsx
│   │   ├── App.jsx
│   │   ├── context/      # Auth context
│   │   ├── components/   # Shared components
│   │   ├── pages/        # Page components
│   │   └── utils/        # API helper
│   └── index.html
├── package.json
├── railway.json
├── nixpacks.toml
└── README.md
```

## Author

**Hrishabh Gupta**
