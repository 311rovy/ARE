import { useState } from 'react';
import { apiRequest } from '../api.js';

function EscrowStatus() {
  const [transactionId, setTransactionId] = useState('');
  const [escrow, setEscrow] = useState(null);
  const [error, setError] = useState('');

  async function lookup() {
    setError('');
    try {
      const data = await apiRequest(`/escrow/${transactionId}`);
      setEscrow(data.escrowCondition);
    } catch (err) {
      setError(err.message);
    }
  }

  async function release() {
    setError('');
    try {
      await apiRequest(`/escrow/${transactionId}/release`, { method: 'PATCH' });
      lookup();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="pb-container">
      <h2>Escrow status</h2>
      <input
        className="pb-input"
        placeholder="Transaction ID"
        value={transactionId}
        onChange={(e) => setTransactionId(e.target.value)}
      />
      <button className="pb-button" onClick={lookup}>
        Look up
      </button>

      {error && <p style={{ color: 'crimson' }}>{error}</p>}

      {escrow && (
        <div className="pb-card">
          <p>{escrow.description}</p>
          <p className={escrow.met ? 'pb-status-complete' : ''}>
            {escrow.met ? 'Milestone met, funds released' : 'Held, waiting on milestone'}
          </p>
          {!escrow.met && (
            <button className="pb-button" onClick={release}>
              Mark milestone met and release
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default EscrowStatus;
