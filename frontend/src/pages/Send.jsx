import { useState } from 'react';
import { apiRequest } from '../api.js';

function Send() {
  const [receiverName, setReceiverName] = useState('');
  const [receiverPhone, setReceiverPhone] = useState('');
  const [amount, setAmount] = useState('');
  const [escrowDescription, setEscrowDescription] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setResult(null);
    try {
      const data = await apiRequest('/transfers', {
        method: 'POST',
        body: JSON.stringify({
          receiverName,
          receiverPhone,
          amount: Number(amount),
          currency: 'USD',
          escrowDescription: escrowDescription || undefined,
        }),
      });
      setResult(data.transaction);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="pb-container">
      <h2>Send a mock foreign transfer</h2>
      <form onSubmit={handleSubmit}>
        <input
          className="pb-input"
          placeholder="Receiver name"
          value={receiverName}
          onChange={(e) => setReceiverName(e.target.value)}
        />
        <input
          className="pb-input"
          placeholder="Receiver M-Pesa phone number, e.g. 2547XXXXXXXX"
          value={receiverPhone}
          onChange={(e) => setReceiverPhone(e.target.value)}
        />
        <input
          className="pb-input"
          placeholder="Amount"
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <input
          className="pb-input"
          placeholder="Escrow milestone description (leave blank to send instantly)"
          value={escrowDescription}
          onChange={(e) => setEscrowDescription(e.target.value)}
        />
        <button className="pb-button" type="submit">
          Send transfer
        </button>
      </form>

      {error && <p style={{ color: 'crimson' }}>{error}</p>}

      {result && (
        <div className="pb-card">
          <p>Transaction #{result.id} created.</p>
          <p>Status: {result.status}</p>
        </div>
      )}
    </div>
  );
}

export default Send;
