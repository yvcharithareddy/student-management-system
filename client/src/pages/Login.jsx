import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../api';
import { Notice } from '../components/ui';

const DEMO = [
  { role: 'Admin', email: 'admin@school.com', password: 'admin123' },
  { role: 'Teacher', email: 'teacher@school.com', password: 'teacher123' },
  { role: 'Student', email: 'student@school.com', password: 'student123' },
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      await login(form.email, form.password);
      navigate('/');
    } catch (e2) {
      setErr(errMsg(e2));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="brand dark">
          <span className="brand-mark">SM</span>
          <span>Student Manager</span>
        </div>
        <h1>Log in</h1>
        <p className="muted">Use your school account to continue.</p>
        <Notice>{err}</Notice>
        <form onSubmit={submit} className="form">
          <label>Email
            <input type="email" required autoFocus value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </label>
          <label>Password
            <input type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </label>
          <button className="btn primary" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
        </form>

        <div className="demo">
          <p className="muted">Demo accounts (after running the seed script)</p>
          <div className="demo-row">
            {DEMO.map((d) => (
              <button key={d.role} type="button" className="btn" onClick={() => setForm({ email: d.email, password: d.password })}>
                Fill {d.role.toLowerCase()}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
