// All roles: view profile, update contact details, change password
import { useState } from 'react';
import api, { errMsg, fmtDate } from '../api';
import { useAuth } from '../context/AuthContext';
import { Notice, PageHeader } from '../components/ui';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [contact, setContact] = useState({ phone: user.phone || '', address: user.address || '' });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [msg, setMsg] = useState({ type: '', text: '' });

  const rows = [
    ['Name', user.name], ['Email', user.email], ['Role', user.role],
    ...(user.role === 'student' ? [['Roll number', user.rollNo], ['Class', user.className], ['Guardian', user.guardianName], ['Date of birth', fmtDate(user.dob)]] : []),
    ...(user.role === 'teacher' ? [['Department', user.department], ['Qualification', user.qualification]] : []),
  ];

  const saveContact = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/auth/profile', contact);
      setUser(data.user);
      setMsg({ type: 'success', text: 'Contact details updated' });
    } catch (e2) {
      setMsg({ type: 'error', text: errMsg(e2) });
    }
  };

  const savePw = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/password', pw);
      setPw({ currentPassword: '', newPassword: '' });
      setMsg({ type: 'success', text: 'Password changed' });
    } catch (e2) {
      setMsg({ type: 'error', text: errMsg(e2) });
    }
  };

  return (
    <>
      <PageHeader title="My profile" />
      <Notice type={msg.type || 'error'} onClose={() => setMsg({ type: '', text: '' })}>{msg.text}</Notice>
      <div className="grid-2">
        <section className="panel">
          <h2>Details</h2>
          <dl className="detail-list">
            {rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v || '–'}</dd></div>)}
          </dl>
        </section>
        <div>
          <section className="panel">
            <h2>Contact</h2>
            <form className="form" onSubmit={saveContact}>
              <label>Phone<input value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} /></label>
              <label>Address<input value={contact.address} onChange={(e) => setContact({ ...contact, address: e.target.value })} /></label>
              <div className="form-actions"><button className="btn primary">Save contact</button></div>
            </form>
          </section>
          <section className="panel spaced">
            <h2>Change password</h2>
            <form className="form" onSubmit={savePw}>
              <label>Current password<input type="password" required value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></label>
              <label>New password<input type="password" minLength={6} required value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></label>
              <div className="form-actions"><button className="btn primary">Change password</button></div>
            </form>
          </section>
        </div>
      </div>
    </>
  );
}
