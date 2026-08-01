# Data Model

## Overview

The prototype uses four core tables: users, transactions, escrow_conditions, and ledger_entries. This mirrors the schema in `database/schema.sql`. The model is intentionally small since the goal is to prove the routing and escrow concepts, not to model a full financial ledger system.

## users

Holds login credentials and basic profile information for the prototype's test accounts. Fields include an id, email, a hashed password, a display name, and a created_at timestamp.

## transactions

Represents a single mock foreign transfer moving through the system. Fields include an id, the sender and receiver identifiers, an amount and currency, a status such as pending, routed, held, paid_out, or failed, an is_escrow flag, and timestamps for created_at and updated_at. When is_escrow is true, the transaction is linked to a row in escrow_conditions and its status stays at held until that condition is marked met.

## escrow_conditions

Represents the milestone that a held transaction is waiting on. Fields include an id, a foreign key back to the transaction, a description of the milestone, a met boolean that is manually toggled for the prototype in place of the real cryptographic condition, and a met_at timestamp that is filled in when the condition is marked met.

## ledger_entries

The audit trail. Every routed payment, whether it went through the Rafiki playground or the fallback simulator, is logged here so it is visible in the Ledger screen. Fields include an id, a foreign key to the transaction, an entry_type such as routed, held, released, or payout_confirmed, a note field for human readable detail, and a created_at timestamp.

## Relationships

A transaction belongs to a user as the sender. A transaction has at most one escrow_condition. A transaction has many ledger_entries, one for each step it passes through on its way from creation to payout.
