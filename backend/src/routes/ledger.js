import express from 'express';
import { query } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAuth);

router.get('/', async (req, res) => {
  const result = await query(
    `SELECT le.* FROM ledger_entries le
     JOIN transactions t ON t.id = le.transaction_id
     WHERE t.sender_id = $1
     ORDER BY le.created_at DESC`,
    [req.userId]
  );

  res.json({ ledgerEntries: result.rows });
});

export default router;
