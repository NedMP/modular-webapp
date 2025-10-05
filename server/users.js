// email -> user record
export const users = new Map();
// default ACL template
export const MODULES = [
  { id: 'admin', name: 'Admin' },
  { id: 'hello', name: 'Hello' }
];
export function ensureUser({ email, name }) {
  if (!users.has(email)) {
    const acl = {};
    for (const m of MODULES) {
      acl[m.id] = { read: m.id === 'hello', write: false };
    }
    // first user to log in becomes admin
    if ([...users.keys()].length === 0) {
      acl.admin = { read: true, write: true };
      acl.hello = { read: true, write: true };
    }
    users.set(email, { email, name, acl });
  }
  return users.get(email);
}
export function listUsers() {
  return [...users.values()];
}
export function listModules() {
  return MODULES;
}
export function updateAcl(email, moduleId, perms) {
  const u = users.get(email);
  if (!u) return null;
  u.acl[moduleId] = { read: !!perms.read, write: !!perms.write };
  return u;
}