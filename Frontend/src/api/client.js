const API_BASE = import.meta.env.DEV ? 'http://localhost:5255' : '';

// Haalt een CSRF-token op voordat we data wijzigen (POST, PUT, DELETE)
async function getCsrfToken() {
  const res = await fetch(`${API_BASE}/api/security/csrf`, {
    credentials: 'include', // stuurt sessiecookie mee
    cache: 'no-store', // voorkomt een oud token uit de cache
  });
  if (!res.ok) throw new Error('CSRF-token ophalen mislukt.');
  const data = await res.json();
  return data.token;
}

// Centrale functie voor alle API-aanroepen vanuit de app
export async function api(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const headers = {};

  // Alleen JSON-header zetten als er een body wordt meegestuurd
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  // Bij schrijfverzoeken (geen GET) eerst het CSRF-token in de header zetten
  if (method !== 'GET') {
    headers['X-CSRF-TOKEN'] = await getCsrfToken();
  }

  const res = await fetch(`${API_BASE}/api${path}`, {
    method,
    credentials: 'include', // zorgt dat de login-sessiecookie meegaat
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  // Duidelijke melding bij veelvoorkomende HTTP-fouten
  if (!res.ok) {
    if (res.status === 400) throw new Error('Ongeldige invoer (400).');
    if (res.status === 401) throw new Error('Niet ingelogd (401).');
    if (res.status === 403) throw new Error('Geen rechten (403).');
    if (res.status === 404) throw new Error('Niet gevonden (404).');
    throw new Error(`Fout (${res.status}).`);
  }

  // 204 No Content heeft geen JSON-body
  if (res.status === 204) return null;
  return res.json().catch(() => null);
}