# Smart Notes

A full-stack notes app with secure login and AI-powered summaries and tags.

🔗 **Live demo:** https://your-app.vercel.app
(The backend is on a free plan, so the first load may take up to a minute.)

## Features
- Sign up and log in with JWT authentication
- Create, edit, delete, and search notes
- One-click AI summary and auto-generated tags (Google Gemini)
- Each user sees only their own notes
- Responsive design

## Tech Stack
- **Frontend:** React, Vite, React Router, Axios
- **Backend:** Node.js, Express
- **Database:** MongoDB Atlas, Mongoose
- **Auth:** JWT, bcrypt password hashing
- **AI:** Google Gemini API
- **Deployment:** Vercel (frontend), Render (backend)

## Screenshots
![Dashboard](screenshots/dashboard.png)
![Login page](Screenshots/Login%20pages.png)
![AI summarized](Screenshots/AI%20Summaized%20tags.png)

## Run Locally
1. Clone the repo
2. Backend:
   cd server
   npm install
   Create a .env file with MONGO_URI, JWT_SECRET, GEMINI_API_KEY
   npm run dev
3. Frontend:
   cd client
   npm install
   npm run dev

## API Endpoints
- POST /api/auth/signup, POST /api/auth/login
- GET, POST /api/notes
- PUT, DELETE /api/notes/:id
- POST /api/notes/:id/ai