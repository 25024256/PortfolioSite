import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { AuthContext } from './useAuth.js';

export function AuthProvider({ children }) {
  // null betekent: niemand ingelogd (of nog niet opgehaald)
  const [user, setUser] = useState(null);

  // Bij het laden van de app kijken of er al een geldige sessie is
  useEffect(() => {
    api('/auth/me')
      .then((data) => setUser(data))
      .catch(() => setUser(null));
  }, []);

  // Logt in en haalt daarna direct de actuele gebruiker + rollen op
  async function login(email, password) {
    await api('/auth/login', { method: 'POST', body: { email, password } });
    const me = await api('/auth/me');
    setUser(me);
  }

  // Registreert een account en haalt daarna de actuele gebruiker op
  async function register(email, password) {
    await api('/auth/register', { method: 'POST', body: { email, password } });
    const me = await api('/auth/me');
    setUser(me);
  }

  // Logt uit op de server en maakt de user-state in React leeg
  async function logout() {
    await api('/auth/logout', { method: 'POST' });
    setUser(null);
  }

  // Alleen Editor of Admin mag items toevoegen, wijzigen of verwijderen
  const roles = user?.roles || [];
  const canEdit = roles.includes('Editor') || roles.includes('Admin');

  return (
    <AuthContext.Provider value={{ user, canEdit, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}