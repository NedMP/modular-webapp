import React, { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar.jsx';
import { me, modules as fetchModules, logout } from './api';
import Admin from './modules/Admin.jsx';
import Hello from './modules/Hello.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const [mods, setMods] = useState([]);
  const [current, setCurrent] = useState('hello');
  const [sidebar, setSidebar] = useState(true);

  useEffect(()=>{
    me().then(u => {
      if (!u) return;
      setUser(u);
      fetchModules().then(setMods);
    });
  },[]);

  if (!user) {
    return (
      <div className="container py-5">
        <h3>Terminal Dashboard</h3>
        <p>Sign in to continue.</p>
        <a className="btn btn-primary" href="http://localhost:3000/auth/google">Sign in with Google</a>
      </div>
    );
  }

  const renderModule = () => {
    if (current === 'admin') return <Admin />;
    if (current === 'hello') return <Hello user={user} modules={mods} />;
    return <div className="p-3">Module not found.</div>;
  };

  const visibleMods = mods.filter(m => user.acl?.[m.id]?.read);

  return (
    <>
      <button
        className="btn btn-outline-secondary position-fixed top-0 start-0 m-2"
        onClick={() => setSidebar(s => !s)}
        aria-label="Toggle sidebar"
      >
        Menu
      </button>

      <div className="d-flex" style={{minHeight:'100vh'}}>
        <Sidebar
          visible={sidebar}
          modules={visibleMods}
          current={current}
          onSelect={setCurrent}
          onLogout={async () => { await logout(); location.reload(); }}
        />
        <div className="flex-grow-1">
          <div className="border-bottom p-2 d-flex justify-content-between align-items-center">
            <div><strong>{mods.find(m=>m.id===current)?.name || 'Dashboard'}</strong></div>
          </div>
          {renderModule()}
        </div>
      </div>
    </>
  );
}