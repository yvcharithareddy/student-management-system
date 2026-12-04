// Student: attendance summary per course and daily records
import { useEffect, useState } from 'react';
import api, { errMsg, fmtDate } from '../api';
import { Badge, Empty, Notice, PageHeader, statusTone } from '../components/ui';

export default function MyAttendance() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    api.get('/attendance/me').then((r) => setData(r.data)).catch((e) => setErr(errMsg(e)));
  }, []);

  return (
    <>
      <PageHeader title="My attendance" subtitle="Late arrivals count as attended. Aim for 75% or more." />
      <Notice>{err}</Notice>
      {data && (
        <>
          {data.summary.length === 0 ? (
            <div className="table-wrap"><Empty>No attendance has been recorded yet.</Empty></div>
          ) : (
            <div className="card-grid">
              {data.summary.map((s) => (
                <article className="course-card" key={s.course._id}>
                  <div className="course-code">{s.course.code}</div>
                  <h3>{s.course.name}</h3>
                  <div className="progress"><div className={s.percentage >= 75 ? 'ok' : 'low'} style={{ width: `${s.percentage}%` }} /></div>
                  <p><strong>{s.percentage}%</strong> <span className="muted">— attended {s.present} of {s.total} classes</span></p>
                </article>
              ))}
            </div>
          )}
          {data.records.length > 0 && (
            <section className="panel spaced">
              <h2>Recent records</h2>
              <table>
                <thead><tr><th>Date</th><th>Course</th><th>Status</th></tr></thead>
                <tbody>
                  {data.records.slice(0, 30).map((r) => (
                    <tr key={r._id}>
                      <td>{fmtDate(r.date)}</td><td>{r.course?.name}</td>
                      <td><Badge tone={statusTone[r.status]}>{r.status[0].toUpperCase() + r.status.slice(1)}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
        </>
      )}
    </>
  );
}
