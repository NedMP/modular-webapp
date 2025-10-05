import React from 'react';

export default function Sidebar({ visible, modules, current, onSelect, onToggle, onLogout }) {
  return (
    <div className={`border-end ${visible ? 'd-block' : 'd-none d-md-block'}`} style={{width: 240}}>
      <div className="d-flex justify-content-between align-items-center p-2 border-bottom">
        <strong>Modules</strong>
        <button className="btn btn-sm btn-outline-secondary" onClick={onToggle}>Toggle</button>
      </div>
      <div className="list-group list-group-flush">
        {modules.map(m => (
          <button key={m.id}
            className={`list-group-item list-group-item-action ${current===m.id?'active':''}`}
            onClick={()=>onSelect(m.id)}>
            {m.name}
          </button>
        ))}
      </div>
      <div className="mt-auto p-2 border-top">
        <button className="btn btn-sm btn-outline-danger w-100" onClick={onLogout}>Sign out</button>
      </div>
    </div>
  );
}