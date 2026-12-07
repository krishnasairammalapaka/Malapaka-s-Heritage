// Thin REST client. Endpoints are served by server/server.js.
const BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path) {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  const json = await res.json();
  return json.data;
}

export const fetchFamily = () => request('/family');
export const fetchPerson = (id) => request(`/family/${encodeURIComponent(id)}`);
export const searchFamily = (q) => request(`/family/search?q=${encodeURIComponent(q)}`);
