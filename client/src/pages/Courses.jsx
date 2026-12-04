// Admin: full CRUD + assign teacher/students.  Teacher & student: read-only list.
import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import { Empty, Modal, Notice, PageHeader } from '../components/ui';

const blank = { name: '', code: '', description: '', teacher: '', students: [] };

export default function Courses() {
  const { user } = useAuth();
  const isAdmin = user.role === 'admin';
  const [courses, setCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(null);
  const [editId, setEditId] = useState(null);
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');
  const [formErr, setFormErr] = useState('');

  const load = useCallback(() => {
    api.get('/courses').then((r) => setCourses(r.data)).catch((e) => setErr(errMsg(e)));
  }, []);

  useEffect(() => {
    load();
    if (isAdmin) {
      api.get('/users', { params: { role: 'teacher' } }).then((r) => setTeachers(r.data));
      api.get('/users', { params: { role: 'student' } }).then((r) => setStudents(r.data));
    }
  }, [load, isAdmin]);

  const openForm = (c) => {
    setFormErr('');
    setEditId(c ? c._id : null);
    setForm(c ? {
      name: c.name, code: c.code, description: c.description || '',
      teacher: c.teacher?._id || '', students: (c.students || []).map((s) => s._id),
    } : { ...blank });
  };

  const toggleStudent = (id) =>
    setForm((f) => ({ ...f, students: f.students.includes(id) ? f.students.filter((s) => s !== id) : [...f.students, id] }));

  const save = async (e) => {
    e.preventDefault();
    setFormErr('');
    const payload = { ...form, teacher: form.teacher || null };
    try {
      if (editId) await api.put(`/courses/${editId}`, payload);
      else await api.post('/courses', payload);
      setForm(null);
      setOk(`Course ${editId ? 'updated' : 'created'}`);
      load();
    } catch (e2) {
      setFormErr(errMsg(e2));
    }
  };

  const remove = async (c) => {
    if (!window.confirm(`Delete ${c.name}? Its attendance, marks and assignments will be removed.`)) return;
    try {
      await api.delete(`/courses/${c._id}`);
      setOk('Course deleted');
      load();
    } catch (e) {
      setErr(errMsg(e));
    }
  };

  return (
    <>
      <PageHeader title={isAdmin ? 'Courses' : 'My courses'} subtitle={`${courses.length} courses`}>
        {isAdmin && <button className="btn primary" onClick={() => openForm(null)}>Add course</button>}
      </PageHeader>
      <Notice onClose={() => setErr('')}>{err}</Notice>
      <Notice type="success" onClose={() => setOk('')}>{ok}</Notice>

      {courses.length === 0 ? (
        <div className="table-wrap"><Empty>{isAdmin ? 'No courses yet. Use “Add course” to create one.' : 'You have no courses assigned yet.'}</Empty></div>
      ) : (
        <div className="card-grid">
          {courses.map((c) => (
            <article className="course-card" key={c._id}>
              <div className="course-code">{c.code}</div>
              <h3>{c.name}</h3>
              <p className="muted">{c.description || 'No description'}</p>
              <dl>
                <div><dt>Teacher</dt><dd>{c.teacher?.name || 'Not assigned'}</dd></div>
                <div><dt>Students</dt><dd>{c.students ? c.students.length : c.studentCount}</dd></div>
              </dl>
              {isAdmin && (
                <div className="actions">
                  <button className="btn small" onClick={() => openForm(c)}>Edit</button>
                  <button className="btn small danger" onClick={() => remove(c)}>Delete</button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {form && (
        <Modal title={editId ? 'Edit course' : 'Add course'} onClose={() => setForm(null)} wide>
          <Notice>{formErr}</Notice>
          <form onSubmit={save} className="form cols">
            <label>Course name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
            <label>Course code<input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} /></label>
            <label className="full">Description<input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
            <label className="full">Teacher
              <select value={form.teacher} onChange={(e) => setForm({ ...form, teacher: e.target.value })}>
                <option value="">No teacher assigned</option>
                {teachers.map((t) => <option key={t._id} value={t._id}>{t.name}{t.department ? ` – ${t.department}` : ''}</option>)}
              </select>
            </label>
            <fieldset className="full">
              <legend>Enrolled students ({form.students.length} selected)</legend>
              <div className="check-grid">
                {students.length === 0 && <span className="muted">Add students first.</span>}
                {students.map((s) => (
                  <label key={s._id} className="check">
                    <input type="checkbox" checked={form.students.includes(s._id)} onChange={() => toggleStudent(s._id)} />
                    {s.name} {s.rollNo && <small className="muted">({s.rollNo})</small>}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="form-actions full">
              <button type="button" className="btn" onClick={() => setForm(null)}>Cancel</button>
              <button className="btn primary">Save course</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
