import React from 'react';

export default function Sidebar({ visible, modules, current, onSelect, onLogout }) {
  if (!visible) return null;
  return (
    <div className="border-end d-flex flex-column" style={{ width: 240, minHeight: '100vh' }}>
      <div className="p-2 border-bottom"><strong>Modules</strong></div>
      <div className="list-group list-group-flush flex-grow-1">
        {modules.map(m => (
          <button
            key={m.id}
            className={`list-group-item list-group-item-action ${current === m.id ? 'active' : ''}`}
            onClick={() => onSelect(m.id)}
          >
            {m.name}
          </button>
        ))}
      </div>
      <div className="p-2 border-top">
        <button className="btn btn-sm btn-outline-danger w-100" onClick={onLogout}>Sign out</button>
      </div>
    </div>
  );
}