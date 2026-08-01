import { useState } from 'react';
import { apiRequest } from '../api.js';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [isSignup, setIsSignup] = useState(false);
  const [message, setMessage] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage('');
    try {
      const path = isSignup ? '/auth/signup' : '/auth/login';
      const body = isSignup ? { email, password, displayName } : { email, password };
      const data = await apiRequest(path, { method: 'POST', body: JSON.stringify(body) });
      localStorage.setItem('pb_token', data.token);
      setMessage('Signed in successfully.');
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <div className="pb-container">
      <h2>{isSignup ? 'Create account' : 'Log in'}</h2>
      <form onSubmit={handleSubmit}>
        {isSignup && (
          <input
            className="pb-input"
            placeholder="Display name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />
        )}
        <input
          className="pb-input"
          placeholder="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          className="pb-input"
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button className="pb-button" type="submit">
          {isSignup ? 'Sign up' : 'Log in'}
        </button>
      </form>
      <p>
        <button onClick={() => setIsSignup(!isSignup)} style={{ background: 'none', border: 'none', color: '#0078D4', cursor: 'pointer' }}>
          {isSignup ? 'Already have an account? Log in' : 'Need an account? Sign up'}
        </button>
      </p>
      {message && <p>{message}</p>}
    </div>
  );
}

export default Login;
