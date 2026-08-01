import { app } from './src/server.js';
import { createServer } from 'node:http';

const server = createServer(app);
server.listen(0, async () => {
  const port = server.address().port;
  const base = `http://127.0.0.1:${port}`;

  const signup = await fetch(`${base}/api/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'demo@example.com', password: 'secret123', displayName: 'Demo User' }),
  });
  console.log('signup', signup.status, await signup.text());

  const login = await fetch(`${base}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'demo@example.com', password: 'secret123' }),
  });
  const loginText = await login.text();
  console.log('login', login.status, loginText);

  const loginBody = JSON.parse(loginText);
  const token = loginBody.token;

  const transfer = await fetch(`${base}/api/transfers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ receiverName: 'Lucy', receiverPhone: '254700000000', amount: 125.5, currency: 'USD' }),
  });
  console.log('transfer', transfer.status, await transfer.text());

  const escrow = await fetch(`${base}/api/transfers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ receiverName: 'Moses', receiverPhone: '254711111111', amount: 80, currency: 'USD', escrowDescription: 'Milestone complete' }),
  });
  console.log('escrow', escrow.status, await escrow.text());

  const ledger = await fetch(`${base}/api/ledger`, { headers: { Authorization: `Bearer ${token}` } });
  console.log('ledger', ledger.status, await ledger.text());

  server.close();
});
