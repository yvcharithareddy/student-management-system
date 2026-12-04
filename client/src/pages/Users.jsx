// Admin: manage teachers or students (full CRUD)
import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { Badge, Empty, Modal, Notice, PageHeader } from '../components/ui';

const blank = {
  name: '', email: '', password: '', phone: '', address: '',
  rollNo: '', className: '', guardianName: '', dob: '',
  department: '', qualification: '', isActive: true,
};

export default function Users({ role }) {
  const isStudent = role === 'student';
  const label = isStudent ? 'student' : 'teacher';
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(null);
  const [editId, setEditId] = useState(null);
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');
  const [formErr, setFormErr] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/users', { params: { role, search } });
      setRows(data);
      setErr('');
    } catch (e) {
      setErr(errMsg(e));
    } finally {
      setLoading(false);
    }
  }, [role, search]);

  useEffect(() => {
    const t = setTimeout(load, 250); // debounce search
    return () => clearTimeout(t);
  }, [load]);

  const openForm = (row) => {
    setFormErr('');
    setEditId(row ? row._id : null);
    setForm(row ? { ...blank, ...row, password: '', dob: row.dob ? row.dob.slice(0, 10) : '' } : { ...blank });
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setFormErr('');
    const payload = { ...form, role };
    if (editId && !payload.password) delete payload.password;
    if (!payload.dob) delete payload.dob;
    try {
      if (editId) await api.put(`/users/${editId}`, payload);
      else await api.post('/users', payload);
      setForm(null);
      setOk(`${label[0].toUpperCase() + label.slice(1)} ${editId ? 'updated' : 'added'}`);
      load();
    } catch (e2) {
      setFormErr(errMsg(e2));
    }
  };

  const remove = async (row) => {
    if (!window.confirm(`Delete ${row.name}? Their attendance and marks will be removed too.`)) return;
    try {
      await api.delete(`/users/${row._id}`);
      setOk(`${row.name} deleted`);
      load();
    } catch (e) {
      setErr(errMsg(e));
    }
  };

  return (
    <>
      <PageHeader title={isStudent ? 'Students' : 'Teachers'} subtitle={`${rows.length} ${label}s`}>
        <input className="search" placeholder={`Search ${label}s`} value={search} onChange={(e) => setSearch(e.target.value)} />
        <button className="btn primary" onClick={() => openForm(null)}>Add {label}</button>
      </PageHeader>
      <Notice onClose={() => setErr('')}>{err}</Notice>
      <Notice type="success" onClose={() => setOk('')}>{ok}</Notice>

      <div className="table-wrap">
        {loading ? <p className="muted pad">Loading…</p> : rows.length === 0 ? (
          <Empty>No {label}s found. Use “Add {label}” to create one.</Empty>
        ) : (
          <table>
            <thead>
              <tr>
                {isStudent && <th>Roll no</th>}
                <th>Name</th><th>Email</th>
                <th>{isStudent ? 'Class' : 'Department'}</th>
                <th>Phone</th><th>Status</th><th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r._id}>
                  {isStudent && <td>{r.rollNo}</td>}
                  <td><strong>{r.name}</strong></td>
                  <td>{r.email}</td>
                  <td>{isStudent ? r.className : r.department}</td>
                  <td>{r.phone}</td>
                  <td><Badge tone={r.isActive ? 'green' : 'gray'}>{r.isActive ? 'Active' : 'Disabled'}</Badge></td>
                  <td className="actions">
                    <button className="btn small" onClick={() => openForm(r)}>Edit</button>
                    <button className="btn small danger" onClick={() => remove(r)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {form && (
        <Modal title={`${editId ? 'Edit' : 'Add'} ${label}`} onClose={() => setForm(null)} wide>
          <Notice>{formErr}</Notice>
          <form onSubmit={save} className="form cols">
            <label>Full name<input required value={form.name} onChange={set('name')} /></label>
            <label>Email<input type="email" required value={form.email} onChange={set('email')} /></label>
            <label>{editId ? 'New password (leave blank to keep)' : 'Password'}
              <input type="password" minLength={6} required={!editId} value={form.password} onChange={set('password')} />
            </label>
            <label>Phone<input value={form.phone} onChange={set('phone')} /></label>
            {isStudent ? (
              <>
                <label>Roll number<input value={form.rollNo} onChange={set('rollNo')} /></label>
                <label>Class<input placeholder="e.g. 10-A" value={form.className} onChange={set('className')} /></label>
                <label>Guardian name<input value={form.guardianName} onChange={set('guardianName')} /></label>
                <label>Date of birth<input type="date" value={form.dob} onChange={set('dob')} /></label>
              </>
            ) : (
              <>
                <label>Department<input value={form.department} onChange={set('department')} /></label>
                <label>Qualification<input value={form.qualification} onChange={set('qualification')} /></label>
              </>
            )}
            <label className="full">Address<input value={form.address} onChange={set('address')} /></label>
            <label className="check full"><input type="checkbox" checked={form.isActive} onChange={set('isActive')} /> Account is active</label>
            <div className="form-actions full">
              <button type="button" className="btn" onClick={() => setForm(null)}>Cancel</button>
              <button className="btn primary">Save {label}</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
