# Northstar Banking Frontend

Responsive React + TypeScript customer portal for the Banking Management System Spring Boot API.

## Features

- Customer registration and sign-in using the backend's HTTP Basic authentication.
- Account overview and account list.
- Create savings/current accounts.
- Deposit, withdraw, and transfer between the authenticated customer's own accounts.
- Account transaction history.
- Responsive desktop/mobile layout, balance masking, loading states, and API error feedback.
- Idempotency keys generated for deposit, withdrawal, and transfer requests.

## Requirements

- Node.js 20.19+ (or 22.12+)
- Backend running and reachable over HTTP(S).

## Local development

1. Start the Spring Boot backend on port 8080.
2. From this directory:

   ```bash
   cp .env.example .env
   npm install
   npm run dev
   ```

3. Open http://localhost:5173.

Set `VITE_API_BASE_URL` in `.env` to the backend API root, including `/api/v1`. Example:

```env
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

## Production build

```bash
npm ci
npm run build
npm run preview
```

The production output is written to `dist/`.

## Deploy to Vercel

- Import this GitHub repository.
- Set the Root Directory to `frontend`.
- Framework preset: Vite.
- Build command: `npm run build`.
- Output directory: `dist`.
- Add `VITE_API_BASE_URL=https://YOUR-BACKEND-HOST/api/v1` to the Production environment.
- Redeploy after setting the environment variable.

The backend must allow the deployed frontend origin in its CORS configuration. Set the backend environment variable `APP_CORS_ALLOWED_ORIGINS` to a comma-separated list of exact origins, for example `https://your-frontend.vercel.app,http://localhost:5173`. The Spring Security CORS policy allows GET, POST, and preflight OPTIONS requests and the `Authorization`, `Content-Type`, `Accept`, and `Idempotency-Key` headers. Do not use `*` for production origins. Serve the backend over HTTPS in production.

## Backend contract used

- `POST /auth/register`
- HTTP Basic authentication for protected endpoints
- `GET /accounts`
- `POST /accounts`
- `GET /accounts/{number}/transactions`
- `POST /accounts/{number}/deposits`
- `POST /accounts/{number}/withdrawals`
- `POST /transfers`

Deposit, withdrawal, and transfer requests send a unique `Idempotency-Key` header.

## Security notes

This frontend follows the current backend contract, which uses HTTP Basic authentication. Credentials are held in `sessionStorage` for the current browser tab/session and sent over HTTPS in production. This is a practical integration for the current project, not a claim of production banking certification. Before handling real financial data, prefer a backend-managed session or short-lived token architecture, add CSRF protections appropriate to that architecture, and complete security review, rate limiting, monitoring, and penetration testing.

The registration flow only creates CUSTOMER users. There is no admin dashboard in this frontend because the current API does not expose an admin workflow.

## Backend end-to-end smoke test

Against a disposable test database/backend, run:

```bash
API_BASE_URL=http://localhost:8080/api/v1 npm run test:e2e
```

The script creates a uniquely named throwaway customer and exercises authentication, anonymous access rejection, account creation, deposit, withdrawal, own-account transfer, and transaction history. It creates persistent records: use only a disposable test environment, never a production banking database. Set `SMOKE_TEST_PASSWORD` only if your test backend requires a different password policy. The script prints the generated test email but never prints the password.
