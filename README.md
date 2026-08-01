# Project Bridge

Project Bridge is a prototype payment bridge that demonstrates how an international transfer can be routed into a mobile-money payout flow using an Interledger-style routing concept and an escrow hold for conditional release. The project is intentionally lightweight and demo-oriented: it focuses on proving the core user journeys and the end-to-end flow rather than replicating a full production payments stack.

## What this prototype demonstrates

The demo shows three core experiences:

1. A mock foreign transfer is submitted and routed into a simulated payout flow.
2. An escrow condition can hold the payout until a milestone is marked complete.
3. Every transaction and payout action is recorded in a ledger for auditing and review.

This is meant as a proof-of-concept for the idea, not a production-grade payment system.

## Repository structure

```text
project-bridge/
  backend/          Node.js and Express API for auth, transfers, escrow, ledger, and M-Pesa callback handling
  frontend/         React + Vite web app with login, send, escrow, and ledger screens
  database/         SQL schema for the data model
  docs/             architecture, API spec, data model, timeline, and risk notes
  scripts/          setup scripts and environment helpers
  .env.example      environment variable template
```

## Tech stack

- Frontend: React, Vite, React Router
- Backend: Node.js, Express, JWT auth
- Data layer: in-memory demo store for local development (with SQL schema provided for future database-backed use)
- Routing concept: a local routing layer that simulates the payment orchestration step
- Payout concept: M-Pesa Daraja-style callback handling for the sandbox-style flow

## Prerequisites

Before you run the project locally, make sure you have:

- Node.js 18+ installed
- npm installed
- A terminal with access to the repository

## Quick start

### 1. Install dependencies

From the repository root, install both frontend and backend dependencies:

```bash
cd backend
npm install

cd ../frontend
npm install
```

### 2. Configure environment variables

Copy the example environment file and review the values:

```bash
cp .env.example .env
```

If you are using the default local demo setup, the included defaults are sufficient for the prototype flow.

### 3. Start the backend

In one terminal:

```bash
cd backend
npm run dev
```

The backend will start on port 5000.

### 4. Start the frontend

In a second terminal:

```bash
cd frontend
npm run dev
```

The frontend will be available at:

- http://localhost:5173/

### 5. Verify the API

You can verify the backend health endpoint with:

```bash
curl http://localhost:5000/api/health
```

Expected response:

```json
{
  "status": "ok",
  "service": "project-bridge-backend"
}
```

## Demo workflow

### Sign up or log in

Use the Login screen to create an account or sign in. The app stores a JWT locally in the browser so subsequent requests are authenticated.

### Send a transfer

On the Send screen:

- Enter a receiver name
- Enter a receiver phone number
- Enter an amount
- Optionally add an escrow milestone description

If no escrow description is provided, the transfer is routed immediately. If an escrow description is provided, the transfer is created in a held state until the milestone is released.

### View escrow status

Use the Escrow screen to look up an escrow transaction and mark the milestone as complete. When released, the backend triggers the routing flow and updates the ledger.

### View ledger activity

The Ledger screen shows the recorded transactions and events for the current user.

## API overview

The backend exposes these endpoints under the /api prefix:

- POST /api/auth/signup — create a user account
- POST /api/auth/login — authenticate and receive a JWT
- POST /api/transfers — create a transfer
- GET /api/transfers — list transfers for the current user
- GET /api/transfers/:id — get a single transfer with escrow metadata
- GET /api/escrow/:transactionId — get escrow condition details
- PATCH /api/escrow/:transactionId/release — mark an escrow milestone as met and release the payment
- GET /api/ledger — list ledger entries for the current user
- POST /api/mpesa/callback — callback endpoint for demo payout updates

## Testing

The backend includes a basic end-to-end regression test for the core flow.

Run it with:

```bash
cd backend
npm test
```

## Build for production

Build the frontend bundle with:

```bash
cd frontend
npm run build
```

## Documentation

Detailed product and technical notes are available in:

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- [docs/API_SPEC.md](docs/API_SPEC.md)
- [docs/DATA_MODEL.md](docs/DATA_MODEL.md)
- [docs/TIMELINE.md](docs/TIMELINE.md)
- [docs/RISKS.md](docs/RISKS.md)

## Scope note

This repository is a prototype and intentionally excludes full production concerns such as live banking integrations, full compliance pipelines, production-grade security controls, and real money movement. The goal is to demonstrate the core flow clearly and safely.

