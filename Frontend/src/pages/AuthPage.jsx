import { useState } from 'react';
import { useAuth } from '../auth/useAuth.js';

export default function AuthPage() {
  const { user, canEdit, login, register, logout } = useAuth();

  // Formuliervelden en feedbackmelding voor de gebruiker
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');

  // Stuurt login of registratie aan en toont het resultaat
  async function handleAction(type) {
    setMsg('');
    try {
      if (type === 'login') await login(email, password);
      if (type === 'register') await register(email, password);
      setMsg('Gelukt.');
    } catch (err) {
      setMsg(err.message);
    }
  }

  // Logt de huidige gebruiker uit
  async function handleLogout() {
    setMsg('');
    try {
      await logout();
      setMsg('Uitgelogd.');
    } catch (err) {
      setMsg(err.message);
    }
  }

  return (
    <main className="container">
      <h2>Account</h2>

      {/* Toont wie er is ingelogd, welke rollen die heeft en of bewerken mag */}
      {user ? (
        <div>
          <p>
            Ingelogd als: {user.email} — Rollen: {(user.roles || []).join(', ') || 'Gast'}
          </p>
          <p>Mag bewerken (Editor/Admin): {canEdit ? 'Ja' : 'Nee'}</p>
          <button type="button" onClick={handleLogout}>
            Uitloggen
          </button>
        </div>
      ) : (
        <p>Niet ingelogd.</p>
      )}

      <br />
      <input
        type="email"
        placeholder="E-mail"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        type="password"
        placeholder="Wachtwoord"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <br />
      <button type="button" onClick={() => handleAction('login')}>
        Inloggen
      </button>
      <button type="button" onClick={() => handleAction('register')}>
        Registreren
      </button>

      {msg && <p>{msg}</p>}
    </main>
  );
}