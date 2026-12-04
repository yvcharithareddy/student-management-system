// Teacher: view assigned students and update their contact information
import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { Empty, Modal, Notice, PageHeader } from '../components/ui';

export default function MyStudents() {
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState('');
  const [form, setForm] = useState(null);
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');

  const load = () => api.get('/teacher/students').then((r) => setRows(r.data)).catch((e) => setErr(errMsg(e)));
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/teacher/students/${form._id}`, form);
      setForm(null);
      setOk('Student information updated');
      load();
    } catch (e2) {
      setErr(errMsg(e2));
      setForm(null);
    }
  };

  const filtered = rows.filter((r) => `${r.name} ${r.rollNo || ''}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <PageHeader title="My students" subtitle={`${rows.length} students across your courses`}>
        <input className="search" placeholder="Search by name or roll no" value={q} onChange={(e) => setQ(e.target.value)} />
      </PageHeader>
      <Notice onClose={() => setErr('')}>{err}</Notice>
      <Notice type="success" onClose={() => setOk('')}>{ok}</Notice>
      <div className="table-wrap">
        {filtered.length === 0 ? <Empty>No students found.</Empty> : (
          <table>
            <thead><tr><th>Roll no</th><th>Name</th><th>Class</th><th>Courses</th><th>Guardian</th><th>Phone</th><th></th></tr></thead>
            <tbody>
              {filtered.map((s) => (
                <tr key={s._id}>
                  <td>{s.rollNo}</td>
                  <td><strong>{s.name}</strong><div className="muted small-text">{s.email}</div></td>
                  <td>{s.className}</td>
                  <td>{s.courses.map((c) => c.code).join(', ')}</td>
                  <td>{s.guardianName}</td>
                  <td>{s.phone}</td>
                  <td className="actions"><button className="btn small" onClick={() => setForm({ ...s })}>Edit info</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {form && (
        <Modal title={`Edit ${form.name}`} onClose={() => setForm(null)}>
          <form onSubmit={save} className="form">
            <label>Class<input value={form.className || ''} onChange={(e) => setForm({ ...form, className: e.target.value })} /></label>
            <label>Guardian name<input value={form.guardianName || ''} onChange={(e) => setForm({ ...form, guardianName: e.target.value })} /></label>
            <label>Phone<input value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
            <label>Address<input value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} /></label>
            <div className="form-actions">
              <button type="button" className="btn" onClick={() => setForm(null)}>Cancel</button>
              <button className="btn primary">Save changes</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
