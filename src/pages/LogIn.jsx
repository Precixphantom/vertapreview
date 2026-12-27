import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BackBar, Banner, Button, Field } from '../components/ui.jsx';
import AuthShell from '../components/AuthShell.jsx';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function LogIn() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (ev) => {
    ev.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const { token, user } = await api.login(form);
      signIn(token, user);
      navigate(location.state?.from?.pathname || '/home', { replace: true });
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell heading="Welcome back" text="Pick up where you left off.">
      <div className="mobile-only"><BackBar title="Welcome back" to="/" /></div>
      <h1 className="title">Log in</h1>
      {location.state?.sessionEnded && <Banner tone="info">You’ve been logged out. Log in again to pick up where you left off.</Banner>}
      {error && (
        <Banner>
          {error.status === 0 ? 'You seem to be offline. Check your connection and try again.' : 'Hmm, that didn’t work. Check your email and password and try again.'}
        </Banner>
      )}
      <form className="stack" onSubmit={submit}>
        <Field label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" required />
        <Field label="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="current-password" required />
        <Button type="submit" loading={busy} loadingText="Logging you in…">Log in</Button>
        <p className="center muted tiny">New to Verta? <Link to="/signup">Create an account</Link></p>
      </form>
      <p className="center tiny muted">Forgot your password? Email afolabiprecious099@gmail.com.</p>
    </AuthShell>
  );
}
