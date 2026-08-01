process.env.NODE_ENV = 'test';

import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { app, resetDatabase } from '../src/server.js';

function startTestServer() {
  const server = createServer(app);
  server.listen(0);
  return server;
}

async function request(server, path, options = {}) {
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;
  const { headers = {}, ...rest } = options;
  const response = await fetch(`${baseUrl}${path}`, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  });
  const body = await response.text();
  return {
    status: response.status,
    body: body ? JSON.parse(body) : null,
  };
}

test('signup, transfer, escrow release, and ledger flow work end to end', async () => {
  resetDatabase();
  const server = startTestServer();
  await once(server, 'listening');

  try {
    const signupResponse = await request(server, '/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email: 'demo@example.com', password: 'secret123', displayName: 'Demo User' }),
    });
    assert.equal(signupResponse.status, 201);
    assert.ok(signupResponse.body.token);

    const loginResponse = await request(server, '/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'demo@example.com', password: 'secret123' }),
    });
    assert.equal(loginResponse.status, 200);

    const token = loginResponse.body.token;
    const transferResponse = await request(server, '/api/transfers', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ receiverName: 'Lucy', receiverPhone: '254700000000', amount: 125.5, currency: 'USD' }),
    });
    assert.equal(transferResponse.status, 201);
    assert.equal(transferResponse.body.transaction.status, 'routed');

    const escrowResponse = await request(server, '/api/transfers', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ receiverName: 'Moses', receiverPhone: '254711111111', amount: 80, currency: 'USD', escrowDescription: 'Milestone complete' }),
    });
    assert.equal(escrowResponse.status, 201);
    assert.equal(escrowResponse.body.transaction.status, 'held');

    const ledgerResponse = await request(server, '/api/ledger', {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(ledgerResponse.status, 200);
    assert.ok(ledgerResponse.body.ledgerEntries.length >= 2);

    const releaseResponse = await request(server, `/api/escrow/${escrowResponse.body.transaction.id}/release`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(releaseResponse.status, 200);
    assert.equal(releaseResponse.body.released, true);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
