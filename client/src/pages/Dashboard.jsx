import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import { Empty, Notice, PageHeader } from '../components/ui';

const SUBTITLE = {
  admin: 'A snapshot of the whole school.',
  teacher: 'Your classes, students and deadlines.',
  student: 'Your courses, attendance and results.',
};

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    api.get('/dashboard').then((r) => setData(r.data)).catch((e) => setErr(errMsg(e)));
  }, []);

  return (
    <>
      <PageHeader title={`Welcome, ${user.name.split(' ')[0]}`} subtitle={SUBTITLE[user.role]} />
      <Notice>{err}</Notice>
      {!data && !err && <p className="muted">Loading…</p>}
      {data && (
        <>
          <div className="stats">
            {data.stats.map((s) => (
              <div className="stat" key={s.label}>
                <div className="stat-value">{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>
          <div className="grid-2">
            {data.lists.map((l) => (
              <section className="panel" key={l.title}>
                <h2>{l.title}</h2>
                {l.items.length === 0 ? (
                  <Empty>Nothing to show yet.</Empty>
                ) : (
                  <ul className="plain-list">
                    {l.items.map((it, i) => (
                      <li key={i}><strong>{it.primary}</strong><span className="muted">{it.secondary}</span></li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </>
      )}
    </>
  );
}
