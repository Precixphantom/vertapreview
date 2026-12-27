import { useState } from 'react';
import { Link, Navigate } from 'react-router';
import { apiRequest } from '../../api/client.js';
import { useAuth } from '../../components/auth/useAuth.js';
import Button from '../../components/Button.jsx';
import TextField from '../../components/TextField.jsx';
import PasswordField from '../../components/PasswordField.jsx';
import AuthShell from '../../components/AuthShell.jsx';
import ErrorBox from '../../components/ErrorBox.jsx';
import { SUPPORT_EMAIL } from '../../config.js';

export default function LogIn() {
  const { token, logIn } = useAuth();
  const [email, setEmail] = useState(''); // what's typed in the email box
  const [password, setPassword] = useState(''); // what's typed in the password box
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false); // true while we wait

  // Already logged in (or just logged in): go to Home.
  if (token) return <Navigate to="/home" replace />;

  async function handleSubmit(event) {
    event.preventDefault(); // stop the browser reloading the page
    setError('');
    setSending(true);

    try {
      const data = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: { email: email.trim(), password }, // trim removes stray spaces
      });
      logIn(data.token); // saves the token, which triggers the move to Home
    } catch (err) {
      // Design wording for no internet and wrong details; other messages come from the backend
      if (err.status === 0) setError('You seem to be offline. Check your connection and try again.');
      else if (err.status === 401) setError('Hmm, that didn’t work. Check your email and password and try again.');
      else setError(err.message);
      setSending(false); // let the student try again
    }
  }

  return (
    <AuthShell heading="Welcome back" text="Pick up where you left off." barTitle="Welcome back">
      <h1 className="title">Log in</h1>
      <ErrorBox message={error} />

      <form onSubmit={handleSubmit}>
        <TextField label="Email" type="email" autoComplete="email" value={email}
          onChange={(e) => setEmail(e.target.value)} required />
        <PasswordField label="Password" autoComplete="current-password" value={password}
          onChange={(e) => setPassword(e.target.value)} required />
        <Button type="submit" disabled={sending}>
          {sending ? <><span className="ring" />Logging you in…</> : 'Log in'}
        </Button>
      </form>

      <p className="center">New to Verta? <Link to="/signup">Create an account</Link></p>
      <p className="center">Forgot your password? Email {SUPPORT_EMAIL}.</p>
    </AuthShell>
  );
}
