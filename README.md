# DevSnippet

DevSnippet is a full-stack personal vault for reusable code snippets and bug fixes. Developers can save, search, organize, favorite, edit, and copy snippets from a responsive workspace. Each new account is seeded with six practical examples.

## Features

- Register and sign in with JWT-based authentication.
- Store snippets with a title, programming language, code, bug-fix note, tags, and favorite status.
- Search snippets and filter by favorite, language, or tag; sort by newest or favorites.
- View syntax-highlighted code with line numbers, and copy code from a snippet card.
- Create, edit, favorite, and delete snippets.
- Generate snippet titles, language, bug-fix notes, and searchable tags from pasted code with Microsoft Foundry; each user gets five successful generations.
- Browse a responsive dashboard with a mobile navigation drawer and keyboard shortcuts (`Ctrl/⌘ K` for search, `N` for a new snippet).
- Switch between dark and light themes; theme choice is saved in the browser.
- See a welcome dialog on first use and start with six predefined snippets.
- Open a profile page, view and copy the account user ID, and update profile information.

## Technology

- **Frontend:** React 18, Vite, Tailwind CSS, Lucide React, Prism.js, Axios
- **Backend:** Node.js, Express, Microsoft Foundry chat completions
- **Database:** MongoDB with Mongoose
- **Authentication:** JSON Web Tokens and bcryptjs
- **Deployment:** GitHub Actions workflow for the backend on Azure App Service

## Project layout

```text
devsnippet/
├── .github/
│   └── workflows/
│       └── main_devsnippet.yml  # Build and deploy backend to Azure
├── backend/
│   ├── config/                  # MongoDB connection
│   ├── middleware/              # JWT authentication
│   ├── models/                  # User, UserData, and Snippet schemas
│   ├── routes/                  # Authentication, profile, snippet, and AI APIs
│   ├── utils/                   # Starter snippet seeding
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── api/                 # Axios client
│   │   ├── assests/             # Brand logo and favicon
│   │   ├── components/          # Navbar, sidebar, cards, and modals
│   │   ├── context/             # Authentication state
│   │   └── pages/               # Dashboard, profile, login, and registration
│   ├── .env.example
│   ├── index.html
│   └── package.json
└── README.md
```

## Requirements

- Node.js 18 or later and npm
- A MongoDB connection string, such as a MongoDB Atlas URI or a local MongoDB instance

The Azure workflow currently uses Node.js 24.

## Configuration

Create local environment files from the examples if they do not already exist. Run these commands from the project root in PowerShell:

```powershell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
```

### Backend: `backend/.env`

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string_here
JWT_SECRET=your_jwt_secret_key_here
CLIENT_URL=http://localhost:5173
AZURE_FOUNDRY_ENDPOINT=https://YOUR-RESOURCE-NAME.openai.azure.com
AZURE_FOUNDRY_API_KEY=your_microsoft_foundry_api_key_here
AZURE_FOUNDRY_DEPLOYMENT=gpt-4.1-mini
DEFAULT_AI_CREDITS=5
```

Replace `MONGO_URI` with your MongoDB connection string. Replace `JWT_SECRET` with a long, unique random value. `CLIENT_URL` is the frontend's origin used by the API's CORS configuration; use the deployed frontend origin in production.

Configure the Microsoft Foundry endpoint and API key, and set `AZURE_FOUNDRY_DEPLOYMENT` to your deployment name (the default is `gpt-4.1-mini`). `DEFAULT_AI_CREDITS` sets the starting balance for new users and existing users whose balance has not yet been initialized. The app allows five AI generations per user by default; a credit is deducted only after valid metadata is returned.

### Frontend: `frontend/.env`

```env
VITE_API_URL=http://localhost:5000/api
```

Set `VITE_API_URL` to the API base URL, including `/api`. This variable is embedded into the frontend at build time and is not a secret.

**Keep `.env` files private.** They are for local development; use your hosting provider's environment/app settings for production values. Do not commit credentials.

## Run locally

Install dependencies and start the backend in one terminal:

```powershell
cd backend
npm ci
npm run dev
```

Start the frontend in a second terminal:

```powershell
cd frontend
npm ci
npm run dev
```

Open the Vite URL printed in the frontend terminal (normally `http://localhost:5173`). The backend listens on port `5000` by default. It requires a working MongoDB connection before it starts accepting requests.

Create an account to receive the starter snippets. The API health check is available at `http://localhost:5000/api/health`.

## Starter snippets

New accounts receive these six examples:

1. Express CORS with credentials
2. MongoDB case-insensitive regex search
3. A reusable React debounce hook
4. SQL duplicate email finder
5. Python dictionary cleanup
6. CSS Grid centering

## API overview

The API base path is `/api`. Registration and login return a JWT and public user profile. Include the token on protected routes as:

```http
Authorization: Bearer <token>
```

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Check API availability; no authentication required |
| `POST` | `/api/auth/register` | Register a user and seed starter snippets |
| `POST` | `/api/auth/login` | Authenticate and receive a JWT |
| `GET` | `/api/auth/me` | Get the authenticated user's profile |
| `GET` | `/api/profile` | Get the authenticated user's extended profile and MongoDB user ID |
| `PUT` | `/api/profile` | Update name, email, role, bio, location, and website |
| `POST` | `/api/ai/generate-metadata` | Generate snippet metadata from code; consumes one AI credit on success |
| `GET` | `/api/snippets` | List the authenticated user's snippets |
| `POST` | `/api/snippets` | Create a snippet |
| `PUT` | `/api/snippets/:id` | Update a snippet |
| `PATCH` | `/api/snippets/:id/favorite` | Toggle a snippet's favorite status |
| `DELETE` | `/api/snippets/:id` | Delete a snippet |

The profile page is available at `/profile`. Extended profile details are stored in the separate MongoDB `userdata` collection, linked to the account in `users`. It stores name, email, role, bio, location, and website; the user ID shown on the page is the account's MongoDB ID. New accounts get a profile during registration, while older accounts get one created automatically the first time they sign in or request their profile.

Snippet listing accepts optional query parameters:

- `search`: match a title, bug-fix note, or tag
- `language`: match a programming language
- `tag`: match a tag
- `favorite=true`: return favorites only
- `sort=newest|favorites`: order newest first or favorites first

For example: `/api/snippets?language=JavaScript&sort=favorites`.

Snippet routes are authenticated and scoped to the signed-in user. The API validates snippet input and returns JSON error messages for invalid requests.

The AI metadata endpoint is authenticated and accepts JSON containing a `code` string between 5 and 10,000 trimmed characters. It returns `title`, `language`, `bugFixNote`, `tags`, and `creditsRemaining`. Requests are not charged when Foundry fails or returns invalid metadata; requests made after all five credits are used return `403`.

## Build

Create a production frontend bundle:

```powershell
cd frontend
npm ci
npm run build
```

The generated site is in `frontend/dist`. Set `VITE_API_URL` to the production API URL before building. To start the API in production, run `npm start` from `backend/` with the required environment variables configured.

## Azure backend deployment

The GitHub Actions workflow at `.github/workflows/main_devsnippet.yml` runs on pushes to `main` and can also be started manually. It installs backend dependencies, runs build and test scripts when present, removes development dependencies, packages the backend, then deploys it to the `devsnippet` Azure Web App.

Configure these GitHub Actions repository secrets with the corresponding Azure IDs:

- `AZUREAPPSERVICE_CLIENTID_52A87F81B71A4926AB3F25625A21782B`
- `AZUREAPPSERVICE_TENANTID_45F530163AC74ECA8EE63707C5ABA67C`
- `AZUREAPPSERVICE_SUBSCRIPTIONID_549A28DBD4344450BB502BA2BF8574F2`

The Azure identity also needs a federated credential for this GitHub repository and the `main` branch.

Add these application settings in the Azure Web App configuration:

- `MONGO_URI`: production MongoDB connection string
- `JWT_SECRET`: long, unique production signing secret
- `CLIENT_URL`: exact deployed frontend origin, such as `https://your-frontend.example`
- `AZURE_FOUNDRY_ENDPOINT`: Microsoft Foundry resource endpoint
- `AZURE_FOUNDRY_API_KEY`: Microsoft Foundry API key
- `AZURE_FOUNDRY_DEPLOYMENT`: configured model deployment name, such as `gpt-4.1-mini`
- `DEFAULT_AI_CREDITS`: `5`
- `PORT`: use the port setting required by the hosting platform, if it does not provide one automatically

The frontend is not deployed by this workflow. Deploy `frontend/dist` to your chosen static hosting provider and configure `VITE_API_URL` to point to the deployed API.
<img width="1902" height="910" alt="image" src="https://github.com/user-attachments/assets/09e214d5-f50c-412b-8886-4f1af2717b6e" />

<img width="1902" height="917" alt="image" src="https://github.com/user-attachments/assets/2125c81e-e3b8-41a0-b571-dbb352a5a6b5" />

<img width="1883" height="908" alt="image" src="https://github.com/user-attachments/assets/89083465-634a-465f-9200-7b69c8bd650b" />

<img width="862" height="906" alt="image" src="https://github.com/user-attachments/assets/dac0e814-a384-44d3-bf70-24f0aee74ea6" />

<img width="1918" height="912" alt="image" src="https://github.com/user-attachments/assets/90d4a951-4342-40ee-b1f2-8542108d2e24" />



