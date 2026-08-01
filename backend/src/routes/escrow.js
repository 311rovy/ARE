import express from 'express';
import { query } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { routePayment } from '../routing/routePayment.js';

const router = express.Router();

router.use(requireAuth);

router.get('/:transactionId', async (req, res) => {
  const result = await query('SELECT * FROM escrow_conditions WHERE transaction_id = $1', [
    req.params.transactionId,
  ]);

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'No escrow condition found for this transaction' });
  }

  res.json({ escrowCondition: result.rows[0] });
});

router.patch('/:transactionId/release', async (req, res) => {
  const txResult = await query(
    'SELECT * FROM transactions WHERE id = $1 AND sender_id = $2',
    [req.params.transactionId, req.userId]
  );

  const transaction = txResult.rows[0];
  if (!transaction) {
    return res.status(404).json({ error: 'Transaction not found' });
  }

  await query(
    `UPDATE escrow_conditions SET met = TRUE, met_at = NOW() WHERE transaction_id = $1`,
    [req.params.transactionId]
  );

  await query(
    `INSERT INTO ledger_entries (transaction_id, entry_type, note) VALUES ($1, 'released', 'Escrow milestone marked met, releasing payment')`,
    [req.params.transactionId]
  );

  const routingResult = await routePayment(transaction);

  res.json({ released: true, routingResult });
});

export default router;
