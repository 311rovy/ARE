# API Endpoints

Base URL for local development: `http://localhost:5000/api`

## Auth

`POST /auth/signup` creates a user account with an email and password and returns a JWT.

`POST /auth/login` authenticates an existing user and returns a JWT.

## Transfers

`POST /transfers` creates a new mock foreign transfer. Body includes sender, receiver, amount, currency, and an optional escrow condition description. If no escrow condition is present the backend attempts to route the payment immediately.

`GET /transfers` lists transfers for the authenticated user.

`GET /transfers/:id` returns a single transfer with its current status and any linked escrow condition.

## Escrow

`GET /escrow/:transactionId` returns the escrow condition linked to a transaction.

`PATCH /escrow/:transactionId/release` marks the linked condition as met and triggers the routing and payout sequence for that transaction.

## Ledger

`GET /ledger` returns all ledger entries for the authenticated user's transactions, ordered newest first, for display on the Ledger screen.

## M-Pesa

`POST /mpesa/callback` receives the Daraja Sandbox STK Push callback and updates the transaction and ledger records based on the result code returned.

## Routing (internal)

These are called by the backend itself rather than the frontend, but are documented here since they are the seam between the API layer and the routing layer described in `ARCHITECTURE.md`.

`routePayment(transactionId)` originates an Open Payments transfer through Rafiki's playground, or through the fallback simulator if `USE_FALLBACK_SIMULATOR=true` in the environment. Writes a ledger entry on success.
