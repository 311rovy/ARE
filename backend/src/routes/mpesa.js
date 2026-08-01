import express from 'express';
import { query } from '../config/db.js';

const router = express.Router();

// Daraja Sandbox posts here after an STK Push attempt completes.
// No auth middleware here since this endpoint is called by Safaricom, not by the frontend.
router.post('/callback', async (req, res) => {
  const callback = req.body?.Body?.stkCallback;

  if (!callback) {
    return res.status(400).json({ error: 'Malformed Daraja callback payload' });
  }

  const { ResultCode, MerchantRequestID } = callback;
  const success = ResultCode === 0;

  // In a full implementation, look up the transaction by a stored
  // MerchantRequestID/CheckoutRequestID mapping rather than assuming order.
  // This stub logs the result to the ledger for demo purposes.
  await query(
    `INSERT INTO ledger_entries (transaction_id, entry_type, note)
     SELECT id, $1, $2 FROM transactions ORDER BY created_at DESC LIMIT 1`,
    [
      success ? 'payout_confirmed' : 'failed',
      `Daraja callback for request ${MerchantRequestID}, result code ${ResultCode}`,
    ]
  );

  if (success) {
    await query(
      `UPDATE transactions SET status = 'paid_out', updated_at = NOW()
       WHERE id = (SELECT id FROM transactions ORDER BY created_at DESC LIMIT 1)`
    );
  }

  res.status(200).json({ received: true });
});

export default router;
