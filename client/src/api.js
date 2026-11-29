export async function api(path, { method = 'GET', body } = {}) {
  const token = JSON.parse(localStorage.getItem('session') || 'null')?.token;
  const res = await fetch(`/api${path}`, {
    method,
    headers: {
      ...(body && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` })
    },
    body: body && JSON.stringify(body)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

export const money = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
export const day = (d) => new Date(d).toLocaleDateString('en-IN', { dateStyle: 'medium' });
export const CATEGORIES = ['Technology', 'Education', 'Health', 'Art', 'Environment', 'Community'];
