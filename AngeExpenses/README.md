# Ange Expenses

A personal expense and income tracker with a React/Vite frontend and an Express/PostgreSQL API. No account or authentication is required.

## Requirements

- Node.js 20+
- PostgreSQL database

## Local development

1. Copy `.env.example` to `.env` and set `DATABASE_URL` to your PostgreSQL connection string.
2. Install dependencies with `npm install`.
3. Start the API and frontend together with `npm run dev`.
4. Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

The API creates its `expenses`, `incomes`, and `budgets` tables with `CREATE TABLE IF NOT EXISTS`; it does not drop tables or records. A database URL is required and startup fails with a clear error if it is missing or the database cannot be reached.

## Deployment

- **Backend (Render Web Service):** set the root directory to this project, build command to `npm install`, start command to `npm start`, and configure `DATABASE_URL` and `CORS_ORIGIN` (the deployed frontend origin). The server binds to `process.env.PORT`.
- **Frontend (Render Static Site):** set the root directory to this project, build command to `npm install && npm run build`, publish directory to `frontend/dist`, and set `VITE_API_URL` to the backend origin or API URL (for example `https://your-api.onrender.com` or `https://your-api.onrender.com/api`). The frontend adds `/api` when it is omitted.

Do not commit `.env` or database credentials. For local browser preview, run `npm run dev --workspace frontend -- --host 0.0.0.0` or deploy the generated static site.
