import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV = {
  admin: [
    ['/', 'Dashboard'], ['/teachers', 'Teachers'], ['/students', 'Students'],
    ['/courses', 'Courses'], ['/assignments', 'Assignments'], ['/profile', 'My profile'],
  ],
  teacher: [
    ['/', 'Dashboard'], ['/my-students', 'My students'], ['/courses', 'My courses'],
    ['/attendance', 'Attendance'], ['/marks', 'Marks'], ['/assignments', 'Assignments'], ['/profile', 'My profile'],
  ],
  student: [
    ['/', 'Dashboard'], ['/courses', 'My courses'], ['/my-attendance', 'Attendance'],
    ['/my-marks', 'Marks and grades'], ['/assignments', 'Assignments'], ['/profile', 'My profile'],
  ],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const onLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="shell">
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand">
          <span className="brand-mark">SM</span>
          <span>Student Manager</span>
        </div>
        <nav onClick={() => setOpen(false)}>
          {NAV[user.role].map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'active' : '')}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="side-foot">
          <div className="who">
            <strong>{user.name}</strong>
            <span>{user.role}</span>
          </div>
          <button className="btn ghost-light" onClick={onLogout}>Log out</button>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <button className="icon-btn menu-btn" onClick={() => setOpen(!open)} aria-label="Toggle menu">☰</button>
          <span className="topbar-title">Student Management System</span>
        </header>
        <main className="content"><Outlet /></main>
      </div>
    </div>
  );
}
