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

The Vite development server proxies `/api` requests to `http://localhost:5000`. `CLIENT_ORIGIN` controls the API's allowed browser origin; set it to the deployed frontend origin in production. Run the production API with `npm run start:server` and build the frontend with `npm run build`.

## Data and administration

On first API startup, each empty content collection is seeded from the existing files in `src/data/`. After that, MongoDB is the source of truth; public pages load medicines, categories, promotions, services, testimonials, and health advice through the API. Existing JSON files are only used for this initial import.

The authenticated dashboard supports creating, editing, hiding, and deleting those content records; editing site branding, public page headings and introductions, contact details, and home hero text; reviewing medicine requests and updating their statuses; and reviewing or resolving contact messages. Requests and contact messages are saved in MongoDB. Customers can check a request's status from **Track Order** using its reference and the phone number used to submit it.

The API uses a signed, expiring admin token. Keep `.env` private and never commit it. The admin account is configured through environment variables rather than a public registration flow.
