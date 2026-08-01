# Architecture

## Purpose

This document describes the prototype architecture for Project Bridge. It exists to keep the seven day build honest about what is a demonstration of a concept versus what belongs to a later funded build.

## Scope

### In scope for the prototype

Simulated ILP style routing logic with no live connector network beyond the local Rafiki playground. Safaricom Daraja Sandbox integration using STK Push and test credentials. A mock inbound foreign transfer trigger through manual form input. A conditional escrow demo that holds a payout until a milestone is marked met and releases it automatically. A single web application with a transaction ledger view. Basic auth using JWT sessions or a test OTP.

### Out of scope for the prototype

Delaware C-Corp and Kenyan subsidiary legal setup. Live SWIFT, Visa, or Wise bank connections. A full KYC and AML compliance pipeline. Kubernetes, SIEM, WAF, and the rest of a production security stack. A native mobile app, load balancing, or multi region infrastructure. Any real money movement or licensed money transfer operations.

## System layers

The application is split into four layers that mirror the shape of the real architecture without its weight.

**Presentation layer.** A React web app with three core screens: Send/Receive, Escrow status, and Ledger. Styled with the Project Bridge palette, white background with blue for primary actions and green for completed states.

**API layer.** Node.js and Express expose REST endpoints for transfer, escrow, and ledger actions, and sit in front of both the database and the routing engine.

**Routing layer.** A local Rafiki playground (interledger/rafiki) simulates two account servicing entities exchanging Open Payments over ILP. The Express backend talks to Rafiki's Admin API to set up peering and issue a wallet address for the demo sender, then calls the Open Payments API to originate a payment. If Rafiki's Docker and TigerBeetle setup takes more than one day to stand up, a hand rolled ILP style simulator module takes its place: packet in, payout instruction out, same interface from the API layer's point of view.

**Payout layer.** The Safaricom Daraja Sandbox handles the mobile money side. STK Push triggers a test payout prompt, and a callback endpoint updates the transaction and ledger records on success or failure.

## Data flow, happy path

A user submits a mock foreign transfer on the Send screen. The backend records the transaction and, unless it is flagged for escrow, immediately calls the routing layer to originate an Open Payments transfer inside the Rafiki playground. Once the routing layer confirms the payment landed on the receiving side, the backend triggers an STK Push through Daraja Sandbox. The Daraja callback marks the transaction as paid out, and the ledger entry updates to reflect the completed state. If the transfer was flagged for escrow, the routing and payout steps are held until the linked condition is manually marked met, at which point the same routing and payout sequence fires.

## Fallback strategy

Rafiki is the primary routing engine because it exercises real Open Payments and ILP plumbing rather than a hand waved mock. It is capped at one day of setup time. If Docker, TigerBeetle, or the git submodules for the Open Payments specs are not cooperating by the end of Day 3, the backend switches its routing calls over to the fallback simulator module, which exposes the same request and response shape so nothing downstream needs to change.

## Visual language

White background. Blue, hex 0078D4, for primary actions. Green, hex 00A86B, for successful or completed states.
