import dotenv from 'dotenv';

dotenv.config();

const state = {
  users: [],
  transactions: [],
  escrowConditions: [],
  ledgerEntries: [],
};

let nextUserId = 1;
let nextTransactionId = 1;
let nextEscrowId = 1;
let nextLedgerId = 1;

function now() {
  return new Date().toISOString();
}

export function resetDatabase() {
  state.users = [];
  state.transactions = [];
  state.escrowConditions = [];
  state.ledgerEntries = [];
  nextUserId = 1;
  nextTransactionId = 1;
  nextEscrowId = 1;
  nextLedgerId = 1;
}

export async function query(text, params = []) {
  const normalized = text.trim().replace(/\s+/g, ' ');
  const values = params || [];

  if (normalized === 'SELECT id FROM users WHERE email = $1') {
    const user = state.users.find((entry) => entry.email === values[0]);
    return { rows: user ? [{ id: user.id }] : [] };
  }

  if (normalized === 'SELECT * FROM users WHERE email = $1') {
    const user = state.users.find((entry) => entry.email === values[0]);
    return { rows: user ? [user] : [] };
  }

  if (normalized.startsWith('INSERT INTO users')) {
    const [email, passwordHash, displayName] = values;
    const user = {
      id: nextUserId++,
      email,
      password_hash: passwordHash,
      display_name: displayName,
      created_at: now(),
    };
    state.users.push(user);
    return {
      rows: [{ id: user.id, email: user.email, display_name: user.display_name }],
      rowCount: 1,
    };
  }

  if (normalized.startsWith('INSERT INTO transactions')) {
    const [senderId, receiverName, receiverPhone, amount, currency, isEscrow, status] = values;
    const transaction = {
      id: nextTransactionId++,
      sender_id: senderId,
      receiver_name: receiverName,
      receiver_phone: receiverPhone,
      amount,
      currency,
      status,
      is_escrow: isEscrow,
      created_at: now(),
      updated_at: now(),
    };
    state.transactions.push(transaction);
    return { rows: [transaction], rowCount: 1 };
  }

  if (normalized.startsWith('INSERT INTO escrow_conditions')) {
    const [transactionId, description] = values;
    const condition = {
      id: nextEscrowId++,
      transaction_id: transactionId,
      description,
      met: false,
      met_at: null,
    };
    state.escrowConditions.push(condition);
    return { rows: [condition], rowCount: 1 };
  }

  if (normalized.includes('INSERT INTO ledger_entries')) {
    if (normalized.includes('SELECT id, $1, $2 FROM transactions ORDER BY created_at DESC LIMIT 1')) {
      const latest = [...state.transactions].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0];
      if (!latest) {
        return { rows: [], rowCount: 0 };
      }
      const entry = {
        id: nextLedgerId++,
        transaction_id: latest.id,
        entry_type: values[0],
        note: values[1],
        created_at: now(),
      };
      state.ledgerEntries.push(entry);
      return { rows: [entry], rowCount: 1 };
    }

    const transactionId = values[0];
    const normalizedText = text.toLowerCase();
    const entryType = normalizedText.includes("'held'")
      ? 'held'
      : normalizedText.includes("'released'")
        ? 'released'
        : normalizedText.includes("'routed'")
          ? 'routed'
          : normalizedText.includes("'failed'")
            ? 'failed'
            : values[1] || 'held';
    const note = values.length >= 3 ? values[2] : values[1] || null;
    const entry = {
      id: nextLedgerId++,
      transaction_id: transactionId,
      entry_type: entryType,
      note,
      created_at: now(),
    };
    state.ledgerEntries.push(entry);
    return { rows: [entry], rowCount: 1 };
  }

  if (normalized === 'SELECT * FROM transactions WHERE sender_id = $1 ORDER BY created_at DESC') {
    const rows = [...state.transactions]
      .filter((entry) => entry.sender_id === values[0])
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return { rows };
  }

  if (normalized === 'SELECT * FROM transactions WHERE id = $1 AND sender_id = $2') {
    const row = state.transactions.find(
      (entry) => entry.id === Number(values[0]) && entry.sender_id === values[1]
    );
    return { rows: row ? [row] : [] };
  }

  if (normalized === 'SELECT * FROM escrow_conditions WHERE transaction_id = $1') {
    const rows = state.escrowConditions.filter((entry) => entry.transaction_id === Number(values[0]));
    return { rows };
  }

  if (normalized === 'SELECT le.* FROM ledger_entries le JOIN transactions t ON t.id = le.transaction_id WHERE t.sender_id = $1 ORDER BY le.created_at DESC') {
    const rows = state.ledgerEntries
      .filter((entry) => state.transactions.some((transaction) => transaction.id === entry.transaction_id && transaction.sender_id === values[0]))
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return { rows };
  }

  if (normalized === 'UPDATE escrow_conditions SET met = TRUE, met_at = NOW() WHERE transaction_id = $1') {
    state.escrowConditions = state.escrowConditions.map((entry) =>
      entry.transaction_id === Number(values[0])
        ? { ...entry, met: true, met_at: now() }
        : entry
    );
    return { rows: [], rowCount: 1 };
  }

  if (normalized === "UPDATE transactions SET status = 'routed', updated_at = NOW() WHERE id = $1") {
    state.transactions = state.transactions.map((entry) =>
      entry.id === Number(values[0]) ? { ...entry, status: 'routed', updated_at: now() } : entry
    );
    return { rows: [], rowCount: 1 };
  }

  if (normalized === "UPDATE transactions SET status = 'paid_out', updated_at = NOW() WHERE id = (SELECT id FROM transactions ORDER BY created_at DESC LIMIT 1)") {
    const latest = [...state.transactions].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0];
    if (latest) {
      state.transactions = state.transactions.map((entry) =>
        entry.id === latest.id ? { ...entry, status: 'paid_out', updated_at: now() } : entry
      );
    }
    return { rows: [], rowCount: 1 };
  }

  throw new Error(`Unsupported query: ${text}`);
}
