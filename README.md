# DevSnippet

DevSnippet is a private code-snippet and bug-fix vault. It includes a React/Vite workspace and an Express API backed by MongoDB. New accounts start with six practical snippets.

## Requirements

- Node.js 18 or newer
- npm
- A MongoDB connection string (local MongoDB or MongoDB Atlas)

## Configure the backend

Open `backend/.env` and replace the placeholder values:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string_here
JWT_SECRET=your_jwt_secret_key_here
CLIENT_URL=http://localhost:5173
```

Paste your MongoDB connection string after `MONGO_URI=`. Set `JWT_SECRET` to a long, unique random value. Keep `.env` files private; `.env.example` contains safe placeholders for setup reference.

## Configure the frontend

The default `frontend/.env` points to the local API:

```env
VITE_API_URL=http://localhost:5000/api
```

Change it if your backend API runs at a different URL.

## Run locally

In the first terminal:

```powershell
cd backend
npm install
npm run dev
```

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL printed in the frontend terminal (normally `http://localhost:5173`). Create an account to receive six starter snippets. The API health check is available at `http://localhost:5000/api/health`.

For production, build the frontend with `npm run build` in `frontend/`, run the backend with `npm start` in `backend/`, and use a strong private JWT secret and an appropriately secured MongoDB deployment.

## Features

- JWT-backed registration, login, and session restoration
- User-owned snippet create, edit, favorite, and delete operations
- Search, language/tag filters, and newest/favorites sorting
- Copyable syntax-highlighted code, responsive navigation, and a mobile drawer
- API filtering by `search`, `language`, `tag`, `favorite=true`, and `sort=newest|favorites`
