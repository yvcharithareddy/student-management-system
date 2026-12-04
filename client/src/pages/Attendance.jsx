// Teacher: take attendance for a course on a date, see attendance percentages
import { useCallback, useEffect, useState } from 'react';
import api, { errMsg, today } from '../api';
import { Badge, Empty, Notice, PageHeader } from '../components/ui';

export default function Attendance() {
  const [courses, setCourses] = useState([]);
  const [course, setCourse] = useState('');
  const [date, setDate] = useState(today());
  const [students, setStudents] = useState([]);
  const [status, setStatus] = useState({});
  const [summary, setSummary] = useState([]);
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');

  useEffect(() => {
    api.get('/courses').then((r) => {
      setCourses(r.data);
      if (r.data[0]) setCourse(r.data[0]._id);
    }).catch((e) => setErr(errMsg(e)));
  }, []);

  const load = useCallback(async () => {
    if (!course) return;
    try {
      const [s, a, sum] = await Promise.all([
        api.get(`/courses/${course}/students`),
        api.get('/attendance', { params: { course, date } }),
        api.get('/attendance/summary', { params: { course } }),
      ]);
      setStudents(s.data);
      const map = {};
      s.data.forEach((st) => { map[st._id] = 'present'; });
      a.data.forEach((r) => { map[r.student] = r.status; });
      setStatus(map);
      setSummary(sum.data);
    } catch (e) {
      setErr(errMsg(e));
    }
  }, [course, date]);

  useEffect(() => { load(); }, [load]);

  const markAll = (v) => {
    const map = {};
    students.forEach((s) => { map[s._id] = v; });
    setStatus(map);
  };

  const save = async () => {
    try {
      const records = Object.entries(status).map(([student, st]) => ({ student, status: st }));
      const { data } = await api.post('/attendance', { course, date, records });
      setOk(data.message);
      load();
    } catch (e) {
      setErr(errMsg(e));
    }
  };

  if (courses.length === 0 && !err) return (<><PageHeader title="Attendance" /><div className="table-wrap"><Empty>You have no courses assigned yet.</Empty></div></>);

  return (
    <>
      <PageHeader title="Attendance" subtitle="Mark who was present for a class">
        <select value={course} onChange={(e) => setCourse(e.target.value)} aria-label="Course">
          {courses.map((c) => <option key={c._id} value={c._id}>{c.name} ({c.code})</option>)}
        </select>
        <input type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} aria-label="Date" />
      </PageHeader>
      <Notice onClose={() => setErr('')}>{err}</Notice>
      <Notice type="success" onClose={() => setOk('')}>{ok}</Notice>

      <div className="table-wrap">
        <div className="toolbar">
          <button className="btn small" onClick={() => markAll('present')}>Mark all present</button>
          <button className="btn small" onClick={() => markAll('absent')}>Mark all absent</button>
        </div>
        {students.length === 0 ? <Empty>No students are enrolled in this course.</Empty> : (
          <table>
            <thead><tr><th>Roll no</th><th>Student</th><th>Status</th></tr></thead>
            <tbody>
              {students.map((s) => (
                <tr key={s._id}>
                  <td>{s.rollNo}</td>
                  <td><strong>{s.name}</strong></td>
                  <td>
                    <div className="seg">
                      {['present', 'late', 'absent'].map((v) => (
                        <label key={v} className={`seg-item ${v} ${status[s._id] === v ? 'on' : ''}`}>
                          <input type="radio" name={`st-${s._id}`} checked={status[s._id] === v} onChange={() => setStatus({ ...status, [s._id]: v })} />
                          {v[0].toUpperCase() + v.slice(1)}
                        </label>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {students.length > 0 && <div className="toolbar end"><button className="btn primary" onClick={save}>Save attendance</button></div>}
      </div>

      <section className="panel spaced">
        <h2>Attendance percentage by student</h2>
        <table>
          <thead><tr><th>Student</th><th>Classes</th><th>Attended</th><th>Percentage</th></tr></thead>
          <tbody>
            {summary.map((r) => (
              <tr key={r.student._id}>
                <td>{r.student.name}</td><td>{r.total}</td><td>{r.present}</td>
                <td>{r.percentage === null ? '–' : <Badge tone={r.percentage >= 75 ? 'green' : 'red'}>{r.percentage}%</Badge>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
