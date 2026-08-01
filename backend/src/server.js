import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.js';
import transferRoutes from './routes/transfers.js';
import escrowRoutes from './routes/escrow.js';
import ledgerRoutes from './routes/ledger.js';
import mpesaRoutes from './routes/mpesa.js';
import { resetDatabase } from './config/db.js';

dotenv.config();

export const app = express();

export { resetDatabase };

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'project-bridge-backend' });
});

app.use('/api/auth', authRoutes);
app.use('/api/transfers', transferRoutes);
app.use('/api/escrow', escrowRoutes);
app.use('/api/ledger', ledgerRoutes);
app.use('/api/mpesa', mpesaRoutes);

export function startServer(port = process.env.PORT || 5000) {
  return app.listen(port, () => {
    console.log(`Project Bridge backend running on port ${port}`);
  });
}

if (process.env.NODE_ENV !== 'test') {
  startServer();
}

export default app;
