// Teacher: create/edit/delete assignments.  Student & admin: view.
import { useCallback, useEffect, useState } from 'react';
import api, { errMsg, fmtDate } from '../api';
import { useAuth } from '../context/AuthContext';
import { Badge, Empty, Modal, Notice, PageHeader } from '../components/ui';

const blank = { course: '', title: '', description: '', dueDate: '' };

export default function Assignments() {
  const { user } = useAuth();
  const canEdit = user.role === 'teacher';
  const [items, setItems] = useState([]);
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState(null);
  const [editId, setEditId] = useState(null);
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');
  const [formErr, setFormErr] = useState('');

  const load = useCallback(() => {
    api.get('/assignments').then((r) => setItems(r.data)).catch((e) => setErr(errMsg(e)));
  }, []);

  useEffect(() => {
    load();
    if (canEdit) api.get('/courses').then((r) => setCourses(r.data));
  }, [load, canEdit]);

  const openForm = (a) => {
    setFormErr('');
    setEditId(a ? a._id : null);
    setForm(a ? { course: a.course._id, title: a.title, description: a.description || '', dueDate: a.dueDate.slice(0, 10) } : { ...blank, course: courses[0]?._id || '' });
  };

  const save = async (e) => {
    e.preventDefault();
    setFormErr('');
    try {
      if (editId) await api.put(`/assignments/${editId}`, form);
      else await api.post('/assignments', form);
      setForm(null);
      setOk(editId ? 'Assignment updated' : 'Assignment created');
      load();
    } catch (e2) {
      setFormErr(errMsg(e2));
    }
  };

  const remove = async (a) => {
    if (!window.confirm(`Delete “${a.title}”?`)) return;
    try {
      await api.delete(`/assignments/${a._id}`);
      setOk('Assignment deleted');
      load();
    } catch (e) {
      setErr(errMsg(e));
    }
  };

  const overdue = (a) => new Date(a.dueDate) < new Date(new Date().toDateString());

  return (
    <>
      <PageHeader title="Assignments" subtitle={`${items.length} assignments`}>
        {canEdit && <button className="btn primary" disabled={courses.length === 0} onClick={() => openForm(null)}>Add assignment</button>}
      </PageHeader>
      <Notice onClose={() => setErr('')}>{err}</Notice>
      <Notice type="success" onClose={() => setOk('')}>{ok}</Notice>

      <div className="table-wrap">
        {items.length === 0 ? <Empty>No assignments yet.</Empty> : (
          <table>
            <thead><tr><th>Title</th><th>Course</th><th>Due</th><th>Status</th>{canEdit && <th></th>}</tr></thead>
            <tbody>
              {items.map((a) => (
                <tr key={a._id}>
                  <td><strong>{a.title}</strong><div className="muted small-text">{a.description}</div></td>
                  <td>{a.course?.name}</td>
                  <td>{fmtDate(a.dueDate)}</td>
                  <td><Badge tone={overdue(a) ? 'gray' : 'green'}>{overdue(a) ? 'Closed' : 'Open'}</Badge></td>
                  {canEdit && (
                    <td className="actions">
                      <button className="btn small" onClick={() => openForm(a)}>Edit</button>
                      <button className="btn small danger" onClick={() => remove(a)}>Delete</button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {form && (
        <Modal title={editId ? 'Edit assignment' : 'Add assignment'} onClose={() => setForm(null)}>
          <Notice>{formErr}</Notice>
          <form onSubmit={save} className="form">
            <label>Course
              <select required disabled={!!editId} value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })}>
                {courses.map((c) => <option key={c._id} value={c._id}>{c.name} ({c.code})</option>)}
              </select>
            </label>
            <label>Title<input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
            <label>Instructions<textarea rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
            <label>Due date<input type="date" required value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} /></label>
            <div className="form-actions">
              <button type="button" className="btn" onClick={() => setForm(null)}>Cancel</button>
              <button className="btn primary">Save assignment</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
