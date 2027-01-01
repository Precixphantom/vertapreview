import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { Banner, Button, Card } from '../components/ui.jsx';
import { NameForm, PasswordForm } from '../components/AccountForms.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../hooks/useTheme.js';
import { useFetch } from '../hooks/useFetch.js';
import { trackLabel } from '../config/settings.js';

const THEMES = [['night', 'Night'], ['day', 'Day'], ['system', 'My device']];

// The department line. A senior picked theirs. A junior only has a suggestion, after the test.
function departmentRow(me) {
  if (me.department) return ['Department', trackLabel(me.department)];
  if (me.level === 'SSS') return ['Department', 'Not chosen yet'];
  if (me.suggested) return ['Suggested department', trackLabel(me.suggested)];
  return null;
}

export default function Account() {
  const { user, signOut, updateUser } = useAuth();
  const navigate = useNavigate();
  const { pref, setPref } = useTheme();
  const { data: me, error, retry } = useFetch(api.me);
  const [editing, setEditing] = useState(null); // 'name', 'password' or null
  const [saved, setSaved] = useState('');
  const dept = me && departmentRow(me);

  const open = (form) => { setSaved(''); setEditing(form); };
  const done = (message) => { setEditing(null); setSaved(message); };
  return (
    <div className="stack settings">
      <h1 className="title">Account</h1>

      <section className="stack" aria-labelledby="s-profile">
        <h2 id="s-profile">Profile</h2>
        <Card className="pad stack">
          <div className="info-rows">
            <div><span className="muted">Name</span><b>{user?.fullName}</b></div>
            <div><span className="muted">Email</span><b>{user?.email}</b></div>
            <div><span className="muted">Level</span><b>{user?.level}</b></div>
            {dept && <div><span className="muted">{dept[0]}</span><b>{dept[1]}</b></div>}
          </div>
          {error && <Banner>We couldn’t load your department. <button type="button" className="linklike" onClick={retry}>Try again</button></Banner>}
          {saved && <Banner tone="info">{saved}</Banner>}
          {!editing && (
            <div className="profile-actions">
              <Button variant="ghost" className="btn-sm" onClick={() => open('name')}>Change name</Button>
              <Button variant="ghost" className="btn-sm" onClick={() => open('password')}>Change password</Button>
            </div>
          )}
          {editing === 'name' && (
            <NameForm name={user?.fullName || ''} onCancel={() => setEditing(null)}
              onSaved={(fullName) => { updateUser({ ...user, fullName }); done('Your name is saved.'); }} />
          )}
          {editing === 'password' && <PasswordForm onCancel={() => setEditing(null)} onSaved={() => done('Your password is changed.')} />}
        </Card>
      </section>

      {me?.reviewer && (
        <section className="stack" aria-labelledby="s-team">
          <h2 id="s-team">Verta team</h2>
          <Link className="row-card" to="/review"><b>Check cut-off marks</b></Link>
        </section>
      )}

      <section className="stack" aria-labelledby="s-look">
        <h2 id="s-look">Appearance</h2>
        <div className="seg" role="radiogroup" aria-label="Theme">
          {THEMES.map(([k, label]) => (
            <button key={k} role="radio" aria-checked={pref === k} className={pref === k ? 'on' : ''} onClick={() => setPref(k)}>{label}</button>
          ))}
        </div>
      </section>

      <section className="stack" aria-labelledby="s-help">
        <h2 id="s-help">Help and legal</h2>
        <Link className="row-card" to="/result"><b>My saved result</b></Link>
        <Link className="row-card" to="/terms"><b>Terms and Privacy</b></Link>
      </section>

      <p className="tiny muted">Need to change your email or level, or delete your account? Email afolabiprecious099@gmail.com.</p>

      <Button variant="ghost" onClick={() => { signOut(); navigate('/'); }}>Log out</Button>
    </div>
  );
}
