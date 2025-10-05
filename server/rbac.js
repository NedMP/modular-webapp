export function requireAuth(req, res, next) {
  if (req.isAuthenticated && req.isAuthenticated()) return next();
  return res.status(401).json({ error: 'unauthenticated' });
}
export function requireModule(scope, moduleId) {
  return (req, res, next) => {
    const u = req.user;
    if (!u) return res.status(401).json({ error: 'unauthenticated' });
    const perms = u.acl?.[moduleId];
    if (!perms) return res.status(403).json({ error: 'forbidden' });
    if (scope === 'read' && perms.read) return next();
    if (scope === 'write' && perms.write) return next();
    return res.status(403).json({ error: 'forbidden' });
  };
}