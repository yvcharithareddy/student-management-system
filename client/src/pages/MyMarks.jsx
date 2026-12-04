// Student: marks, grades and overall performance
import { useEffect, useState } from 'react';
import api, { errMsg, fmtDate } from '../api';
import { Badge, Empty, gradeTone, Notice, PageHeader } from '../components/ui';

export default function MyMarks() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    api.get('/marks/me').then((r) => setData(r.data)).catch((e) => setErr(errMsg(e)));
  }, []);

  // average percentage per course
  const perCourse = {};
  data?.marks.forEach((m) => {
    const k = m.course?.name || 'Unknown';
    perCourse[k] = perCourse[k] || [];
    perCourse[k].push(m.percentage);
  });

  return (
    <>
      <PageHeader title="Marks and grades" subtitle={data?.average != null ? `Overall average: ${data.average}%` : 'Your exam results'} />
      <Notice>{err}</Notice>
      {data && (
        <>
          {Object.keys(perCourse).length > 0 && (
            <div className="card-grid">
              {Object.entries(perCourse).map(([name, arr]) => {
                const avg = Math.round((arr.reduce((a, b) => a + b, 0) / arr.length) * 10) / 10;
                return (
                  <article className="course-card" key={name}>
                    <h3>{name}</h3>
                    <div className="progress"><div className={avg >= 50 ? 'ok' : 'low'} style={{ width: `${Math.min(avg, 100)}%` }} /></div>
                    <p><strong>{avg}%</strong> <span className="muted">average over {arr.length} exams</span></p>
                  </article>
                );
              })}
            </div>
          )}
          <div className="table-wrap spaced">
            {data.marks.length === 0 ? <Empty>No marks have been published yet.</Empty> : (
              <table>
                <thead><tr><th>Course</th><th>Exam</th><th>Score</th><th>Percentage</th><th>Grade</th><th>Date</th></tr></thead>
                <tbody>
                  {data.marks.map((m) => (
                    <tr key={m._id}>
                      <td>{m.course?.name}</td><td>{m.examName}</td>
                      <td>{m.score} / {m.maxScore}</td><td>{m.percentage}%</td>
                      <td><Badge tone={gradeTone(m.grade)}>{m.grade}</Badge></td>
                      <td>{fmtDate(m.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </>
  );
}
