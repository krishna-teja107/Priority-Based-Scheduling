import React from 'react';
import { Link } from 'react-router-dom';
import { LayoutDashboard, Users, LogOut, Clock } from 'lucide-react';

function Navbar({ user, onLogout }) {
  return (
    <nav className="navbar">
      <div className="container">
        <Link to="/" className="navbar-brand">
          <Clock size={24} color="var(--primary)" />
          <span>FairQueue OS</span>
        </Link>
        <div className="navbar-nav">
          {user ? (
            <>
              <span style={{ color: 'var(--text-secondary)' }}>Hello, {user.name}</span>
              <Link to="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <LayoutDashboard size={18} /> Dashboard
              </Link>
              {user.role === 'admin' && (
                <Link to="/queue" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Users size={18} /> Live Queue
                </Link>
              )}
              <button onClick={onLogout} className="btn" style={{ background: 'transparent', color: 'var(--danger)', padding: '0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <LogOut size={18} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>Login</Link>
              <Link to="/register" className="btn" style={{ background: 'var(--surface-light)', color: 'white', padding: '0.5rem 1rem' }}>Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
