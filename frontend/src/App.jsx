import { Routes, Route, NavLink } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Send from './pages/Send.jsx';
import EscrowStatus from './pages/EscrowStatus.jsx';
import Ledger from './pages/Ledger.jsx';

function App() {
  return (
    <div>
      <nav className="pb-nav">
        <NavLink to="/" end>
          Send / Receive
        </NavLink>
        <NavLink to="/escrow">Escrow status</NavLink>
        <NavLink to="/ledger">Ledger</NavLink>
        <NavLink to="/login">Login</NavLink>
      </nav>

      <Routes>
        <Route path="/" element={<Send />} />
        <Route path="/escrow" element={<EscrowStatus />} />
        <Route path="/ledger" element={<Ledger />} />
        <Route path="/login" element={<Login />} />
      </Routes>
    </div>
  );
}

export default App;
