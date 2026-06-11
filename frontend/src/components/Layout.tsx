/* -----------------------------------------------------------------------
 * <copyright company="Microsoft Corporation">
 *   Copyright (c) Microsoft Corporation.  All rights reserved.
 * </copyright>
 * ----------------------------------------------------------------------- */

import { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const links = [
  { to: '/', label: 'Dashboard' },
  { to: '/habits', label: 'Habits' },
  { to: '/progress', label: 'Progress' },
  { to: '/groups', label: 'Groups' },
];

export default function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">⚡ Momentum</div>
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.to === '/'}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            {l.label}
          </NavLink>
        ))}
      </aside>
      <div className="main">
        <div className="topbar">
          <div />
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {user?.avatarUrl && (
              <img
                src={user.avatarUrl}
                alt={user.name ?? 'user'}
                width={32}
                height={32}
                style={{ borderRadius: '50%' }}
              />
            )}
            <span className="muted">{user?.name ?? user?.email}</span>
            <button className="btn secondary" onClick={logout}>
              Sign out
            </button>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
