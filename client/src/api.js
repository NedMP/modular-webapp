const BASE = 'http://localhost:3000';
export async function me() {
  const r = await fetch(`${BASE}/api/me`, { credentials: 'include' });
  if (r.status === 401) return null;
  return r.json();
}
export async function modules() {
  const r = await fetch(`${BASE}/api/modules`, { credentials: 'include' });
  return r.json();
}
export async function users() {
  const r = await fetch(`${BASE}/api/users`, { credentials: 'include' });
  if (!r.ok) throw new Error('fetch users failed');
  return r.json();
}
export async function setAcl(email, moduleId, read, write) {
  const r = await fetch(`${BASE}/api/users/${encodeURIComponent(email)}/acl`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ moduleId, read, write })
  });
  if (!r.ok) throw new Error('update acl failed');
  return r.json();
}
export async function logout() {
  await fetch(`${BASE}/auth/logout`, { method: 'POST', credentials: 'include' });
}