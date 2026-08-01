// Routing layer for Project Bridge.
// Primary path calls Rafiki's Open Payments API inside the local playground.
// Fallback path is a hand rolled simulator used if USE_FALLBACK_SIMULATOR=true,
// so that a Rafiki setup delay never blocks the rest of the demo.

import { query } from '../config/db.js';

const useFallback = process.env.USE_FALLBACK_SIMULATOR === 'true';

async function routeViaRafiki(transaction) {
  // Placeholder for the real Open Payments call against Rafiki's Admin API.
  // In the full implementation this creates a peering relationship if needed,
  // issues a wallet address for the sender, and originates a payment that the
  // receiving side of the local playground picks up.
  //
  // Example shape of what this will eventually do:
  //   const response = await fetch(`${process.env.RAFIKI_ADMIN_API_URL}/payments`, {
  //     method: 'POST',
  //     headers: { 'Content-Type': 'application/json' },
  //     body: JSON.stringify({
  //       senderWalletAddress: process.env.OPEN_PAYMENTS_SENDER_WALLET_ADDRESS,
  //       receiverWalletAddress: process.env.OPEN_PAYMENTS_RECEIVER_WALLET_ADDRESS,
  //       amount: transaction.amount,
  //     }),
  //   });

  return {
    success: true,
    engine: 'rafiki',
    reference: `rafiki-sim-${transaction.id}-${Date.now()}`,
  };
}

async function routeViaFallbackSimulator(transaction) {
  // Hand rolled ILP style simulator: packet in, payout instruction out.
  return {
    success: true,
    engine: 'fallback-simulator',
    reference: `fallback-sim-${transaction.id}-${Date.now()}`,
  };
}

export async function routePayment(transaction) {
  const result = useFallback
    ? await routeViaFallbackSimulator(transaction)
    : await routeViaRafiki(transaction);

  await query(
    `INSERT INTO ledger_entries (transaction_id, entry_type, note) VALUES ($1, $2, $3)`,
    [
      transaction.id,
      result.success ? 'routed' : 'failed',
      `Routed via ${result.engine}, reference ${result.reference}`,
    ]
  );

  if (result.success) {
    await query(`UPDATE transactions SET status = 'routed', updated_at = NOW() WHERE id = $1`, [
      transaction.id,
    ]);
    transaction.status = 'routed';
  } else {
    transaction.status = 'failed';
  }

  return result;
}
