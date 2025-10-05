import React from 'react';

export default function Hello({ user, modules }) {
  const allowed = Object.entries(user.acl || {})
    .filter(([_, p]) => p.read)
    .map(([id]) => id);
  return (
    <div className="p-3">
      <h4>Hello {user.name || user.email}</h4>
      <p>You have access to:</p>
      <ul>
        {allowed.length ? allowed.map(id => {
          const m = modules.find(x => x.id === id);
          return <li key={id}>{m?.name || id} ({id})</li>;
        }) : <li>None</li>}
      </ul>
    </div>
  );
}