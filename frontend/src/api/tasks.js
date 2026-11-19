const BASE = '/tasks';

async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || `HTTP ${res.status}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const getTasks = () => request(BASE);
export const createTask = (payload) =>
  request(BASE, { method: 'POST', body: JSON.stringify(payload) });
export const updateTask = (id, payload) =>
  request(`${BASE}/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const deleteTask = (id) =>
  request(`${BASE}/${id}`, { method: 'DELETE' });