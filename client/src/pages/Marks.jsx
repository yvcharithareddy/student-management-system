// Teacher: add, update and delete student marks
import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { Badge, Empty, gradeTone, Modal, Notice, PageHeader } from '../components/ui';

const blank = { student: '', examName: '', score: '', maxScore: 100 };

export default function Marks() {
  const [courses, setCourses] = useState([]);
  const [course, setCourse] = useState('');
  const [students, setStudents] = useState([]);
  const [marks, setMarks] = useState([]);
  const [form, setForm] = useState(null);
  const [editId, setEditId] = useState(null);
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');
  const [formErr, setFormErr] = useState('');

  useEffect(() => {
    api.get('/courses').then((r) => {
      setCourses(r.data);
      if (r.data[0]) setCourse(r.data[0]._id);
    }).catch((e) => setErr(errMsg(e)));
  }, []);

  const load = useCallback(async () => {
    if (!course) return;
    try {
      const [s, m] = await Promise.all([api.get(`/courses/${course}/students`), api.get('/marks', { params: { course } })]);
      setStudents(s.data);
      setMarks(m.data);
    } catch (e) {
      setErr(errMsg(e));
    }
  }, [course]);

  useEffect(() => { load(); }, [load]);

  const openForm = (m) => {
    setFormErr('');
    setEditId(m ? m._id : null);
    setForm(m ? { student: m.student._id, examName: m.examName, score: m.score, maxScore: m.maxScore } : { ...blank });
  };

  const save = async (e) => {
    e.preventDefault();
    setFormErr('');
    try {
      if (editId) await api.put(`/marks/${editId}`, form);
      else await api.post('/marks', { ...form, course });
      setForm(null);
      setOk(editId ? 'Marks updated' : 'Marks added');
      load();
    } catch (e2) {
      setFormErr(errMsg(e2));
    }
  };

  const remove = async (m) => {
    if (!window.confirm(`Delete ${m.student.name}'s ${m.examName} mark?`)) return;
    try {
      await api.delete(`/marks/${m._id}`);
      setOk('Marks deleted');
      load();
    } catch (e) {
      setErr(errMsg(e));
    }
  };

  if (courses.length === 0 && !err) return (<><PageHeader title="Marks" /><div className="table-wrap"><Empty>You have no courses assigned yet.</Empty></div></>);

  return (
    <>
      <PageHeader title="Marks" subtitle="Enter exam scores and track performance">
        <select value={course} onChange={(e) => setCourse(e.target.value)} aria-label="Course">
          {courses.map((c) => <option key={c._id} value={c._id}>{c.name} ({c.code})</option>)}
        </select>
        <button className="btn primary" onClick={() => openForm(null)}>Add marks</button>
      </PageHeader>
      <Notice onClose={() => setErr('')}>{err}</Notice>
      <Notice type="success" onClose={() => setOk('')}>{ok}</Notice>

      <div className="table-wrap">
        {marks.length === 0 ? <Empty>No marks recorded for this course yet.</Empty> : (
          <table>
            <thead><tr><th>Student</th><th>Exam</th><th>Score</th><th>Percentage</th><th>Grade</th><th></th></tr></thead>
            <tbody>
              {marks.map((m) => (
                <tr key={m._id}>
                  <td><strong>{m.student?.name}</strong> <span className="muted">{m.student?.rollNo}</span></td>
                  <td>{m.examName}</td>
                  <td>{m.score} / {m.maxScore}</td>
                  <td>{m.percentage}%</td>
                  <td><Badge tone={gradeTone(m.grade)}>{m.grade}</Badge></td>
                  <td className="actions">
                    <button className="btn small" onClick={() => openForm(m)}>Edit</button>
                    <button className="btn small danger" onClick={() => remove(m)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {form && (
        <Modal title={editId ? 'Edit marks' : 'Add marks'} onClose={() => setForm(null)}>
          <Notice>{formErr}</Notice>
          <form onSubmit={save} className="form">
            <label>Student
              <select required disabled={!!editId} value={form.student} onChange={(e) => setForm({ ...form, student: e.target.value })}>
                <option value="">Select a student</option>
                {students.map((s) => <option key={s._id} value={s._id}>{s.name} {s.rollNo ? `(${s.rollNo})` : ''}</option>)}
              </select>
            </label>
            <label>Exam name<input required placeholder="e.g. Mid term" value={form.examName} onChange={(e) => setForm({ ...form, examName: e.target.value })} /></label>
            <div className="two">
              <label>Score<input type="number" min="0" step="0.5" required value={form.score} onChange={(e) => setForm({ ...form, score: e.target.value })} /></label>
              <label>Out of<input type="number" min="1" required value={form.maxScore} onChange={(e) => setForm({ ...form, maxScore: e.target.value })} /></label>
            </div>
            <div className="form-actions">
              <button type="button" className="btn" onClick={() => setForm(null)}>Cancel</button>
              <button className="btn primary">Save marks</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
