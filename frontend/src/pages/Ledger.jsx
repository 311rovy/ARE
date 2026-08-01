import { useEffect, useState } from 'react';
import { apiRequest } from '../api.js';

function Ledger() {
  const [entries, setEntries] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/ledger')
      .then((data) => setEntries(data.ledgerEntries))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="pb-container">
      <h2>Ledger</h2>
      {error && <p style={{ color: 'crimson' }}>{error}</p>}
      {entries.map((entry) => (
        <div className="pb-card" key={entry.id}>
          <p>
            <strong>{entry.entry_type}</strong> on transaction #{entry.transaction_id}
          </p>
          <p>{entry.note}</p>
          <p>{new Date(entry.created_at).toLocaleString()}</p>
        </div>
      ))}
      {entries.length === 0 && !error && <p>No ledger entries yet.</p>}
    </div>
  );
}

export default Ledger;
