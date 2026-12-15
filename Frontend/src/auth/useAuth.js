import { createContext, useContext } from 'react';

// Context-object dat de auth-gegevens doorgeeft aan de componenten
export const AuthContext = createContext(null);

// Korte hook zodat pagina's en componenten makkelijk bij auth kunnen
export function useAuth() {
  return useContext(AuthContext);
}