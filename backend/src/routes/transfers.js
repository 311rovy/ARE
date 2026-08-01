import express from 'express';
import { query } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { routePayment } from '../routing/routePayment.js';

const router = express.Router();

router.use(requireAuth);

router.post('/', async (req, res) => {
  const { receiverName, receiverPhone, amount, currency, escrowDescription } = req.body;

  if (!receiverName || !receiverPhone || !amount) {
    return res.status(400).json({ error: 'receiverName, receiverPhone, and amount are required' });
  }

  const isEscrow = Boolean(escrowDescription);

  const result = await query(
    `INSERT INTO transactions (sender_id, receiver_name, receiver_phone, amount, currency, is_escrow, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
    [req.userId, receiverName, receiverPhone, amount, currency || 'USD', isEscrow, isEscrow ? 'held' : 'pending']
  );

  const transaction = result.rows[0];

  if (isEscrow) {
    await query('INSERT INTO escrow_conditions (transaction_id, description) VALUES ($1, $2)', [
      transaction.id,
      escrowDescription,
    ]);
    await query(
      `INSERT INTO ledger_entries (transaction_id, entry_type, note) VALUES ($1, 'held', $2)`,
      [transaction.id, `Held pending milestone: ${escrowDescription}`]
    );
  } else {
    const routingResult = await routePayment(transaction);
    transaction.status = routingResult.success ? 'routed' : 'failed';
  }

  res.status(201).json({ transaction });
});

router.get('/', async (req, res) => {
  const result = await query(
    'SELECT * FROM transactions WHERE sender_id = $1 ORDER BY created_at DESC',
    [req.userId]
  );
  res.json({ transactions: result.rows });
});

router.get('/:id', async (req, res) => {
  const result = await query(
    'SELECT * FROM transactions WHERE id = $1 AND sender_id = $2',
    [req.params.id, req.userId]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Transaction not found' });
  }

  const escrow = await query('SELECT * FROM escrow_conditions WHERE transaction_id = $1', [
    req.params.id,
  ]);

  res.json({ transaction: result.rows[0], escrowCondition: escrow.rows[0] || null });
});

export default router;
