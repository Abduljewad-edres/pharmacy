# MediCare Pharmacy

The project keeps the existing Vite/React public site in `src/` and adds an Express/MongoDB API in `server/`.

## Requirements

- Node.js 20 or newer
- MongoDB (local or hosted)

## Setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env`.
3. Set `MONGODB_URI`, a random `JWT_SECRET` of at least 32 characters, `ADMIN_USERNAME`, and a strong `ADMIN_PASSWORD`.
4. Start the API and frontend in separate terminals:

   ```sh
   npm run dev:server
   npm run dev
   ```

5. Open the Vite URL and use the **Dashboard** link. The initial admin account is the username and password configured in `.env`.

The Vite development server proxies `/api` requests to `http://localhost:5000`. `CLIENT_ORIGIN` controls the API's allowed browser origin; set it if you host the frontend separately.

## Deploying on Render (Frontend + Backend together)

The Express server in `server/index.js` serves the built Vite frontend from `dist/` alongside `/api` and `/uploads`, so both frontend and backend run from a single Render Web Service.

1. Push the repository to GitHub (make sure MongoDB Atlas Network Access allows connections from Render, e.g. `0.0.0.0/0`).
2. In Render, either create a **Blueprint** from [`render.yaml`](./render.yaml) or create a **Web Service** with:
   - **Build Command:** `npm install && npm --prefix server install && npm run build`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
3. Set the required environment variables:
   - `MONGODB_URI`
   - `JWT_SECRET` (at least 32 characters; auto-generated when using Blueprint)
   - `ADMIN_USERNAME`
   - `ADMIN_PASSWORD` (or `ADMIN_PASSWORD_HASH`)

> Note: Render's free tier uses an ephemeral filesystem, so receipt images uploaded to `server/uploads` are not preserved across restarts or redeploys unless you attach a Persistent Disk or use external object storage.

## Data and administration

On first API startup, each empty content collection is seeded from the existing files in `src/data/`. After that, MongoDB is the source of truth; public pages load medicines, categories, promotions, services, testimonials, and health advice through the API. Existing JSON files are only used for this initial import.

The authenticated dashboard supports creating, editing, hiding, and deleting those content records; editing site branding, public page headings and introductions, contact details, and home hero text; reviewing medicine requests and updating their statuses; and reviewing or resolving contact messages. Requests and contact messages are saved in MongoDB. Customers can check a request's status from **Track Order** using its reference and the phone number used to submit it.

The API uses a signed, expiring admin token. Keep `.env` private and never commit it. The admin account is configured through environment variables rather than a public registration flow.
