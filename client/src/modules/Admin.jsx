import React, { useEffect, useState } from 'react';
import { users as fetchUsers, modules as fetchModules, setAcl } from '../api';

export default function Admin() {
  const [users, setUsers] = useState([]);
  const [mods, setMods] = useState([]);

  useEffect(()=>{
    fetchModules().then(setMods);
    fetchUsers().then(setUsers).catch(()=> setUsers([]));
  },[]);

  const toggle = async (email, moduleId, field) => {
    const u = users.find(x=>x.email===email);
    const current = u.acl?.[moduleId] || { read:false, write:false };
    const next = { ...current, [field]: !current[field] };
    await setAcl(email, moduleId, next.read, next.write);
    setUsers(users.map(x=> x.email===email ? { ...x, acl: { ...x.acl, [moduleId]: next } } : x));
  };

  return (
    <div className="p-3">
      <h4>Users & Access</h4>
      <div className="table-responsive">
        <table className="table table-sm align-middle">
          <thead>
            <tr>
              <th>User</th>
              {mods.map(m=><th key={m.id} className="text-center">{m.name}<div className="small text-muted">{m.id}</div></th>)}
            </tr>
          </thead>
          <tbody>
            {users.map(u=>(
              <tr key={u.email}>
                <td>
                  <div>{u.name || u.email}</div>
                  <div className="small text-muted">{u.email}</div>
                </td>
                {mods.map(m=>{
                  const p = u.acl?.[m.id] || {};
                  return (
                    <td key={m.id} className="text-center">
                      <div className="form-check form-check-inline">
                        <input className="form-check-input" type="checkbox" checked={!!p.read}
                          onChange={()=>toggle(u.email, m.id, 'read')}/>
                        <label className="form-check-label">read</label>
                      </div>
                      <div className="form-check form-check-inline">
                        <input className="form-check-input" type="checkbox" checked={!!p.write}
                          onChange={()=>toggle(u.email, m.id, 'write')}/>
                        <label className="form-check-label">write</label>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}