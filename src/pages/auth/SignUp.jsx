import { useState } from 'react';
import { Link, Navigate } from 'react-router';
import { apiRequest } from '../../api/client.js';
import { useAuth } from '../../components/auth/useAuth.js';
import Button from '../../components/Button.jsx';
import TextField from '../../components/TextField.jsx';
import PasswordField from '../../components/PasswordField.jsx';
import AuthShell from '../../components/AuthShell.jsx';
import ErrorBox from '../../components/ErrorBox.jsx';

export default function SignUp() {
  const { token, logIn } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [level, setLevel] = useState(''); // empty until the student chooses
  const [accepted, setAccepted] = useState(false); // the Terms tick box
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [problems, setProblems] = useState({}); // messages under each box

  // Once logged in, go to Home.
  if (token) return <Navigate to="/home" replace />;

  async function handleSubmit(event) {
    event.preventDefault(); // stop the browser reloading the page
    setError('');

    // Check every box and show a message under each wrong one.
    const found = {};
    if (!fullName.trim()) found.fullName = 'Please tell us your name.';
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) found.email = 'Enter an email like you@example.com.';
    if (password.length < 8) found.password = 'Use at least 8 characters.';
    if (!level) found.level = 'Choose JSS or SSS.';
    if (!accepted) found.agree = 'Please agree to the Terms and Privacy to continue.';
    setProblems(found);
    if (Object.keys(found).length) return; // stop until they are fixed

    setSending(true);
    try {
      const data = await apiRequest('/api/auth/signup', {
        method: 'POST',
        body: {
          full_name: fullName.trim(),
          email: email.trim(),
          password,
          level,
          accept_terms: accepted,
        },
      });
      logIn(data.token); // signs the student in straight away
    } catch (err) {
      setError(err.message);
      setSending(false);
    }
  }

  return (
    <AuthShell heading="Welcome to Verta" text="Your best track, your courses, your future." barTitle="Create your account">
      <h1 className="title">Create your account</h1>
      <ErrorBox message={error} />

      {/* noValidate: we show our own messages instead of the browser's */}
      <form onSubmit={handleSubmit} noValidate>
        <TextField label="Full name" autoComplete="name" maxLength={150} placeholder="Your full name"
          value={fullName} onChange={(e) => setFullName(e.target.value)} error={problems.fullName} />
        <TextField label="Email" type="email" autoComplete="email" maxLength={150} placeholder="you@example.com"
          value={email} onChange={(e) => setEmail(e.target.value)} error={problems.email} />
        <PasswordField label="Password" autoComplete="new-password" maxLength={72} placeholder="Choose a password"
          value={password} onChange={(e) => setPassword(e.target.value)} error={problems.password} />

        <fieldset className="choice">
          <legend>Your level</legend>
          <div className="choice-row">
            {[['JSS', 'Junior secondary'], ['SSS', 'Senior secondary']].map(([value, sub]) => (
              <label key={value} className={level === value ? 'choice-card on' : 'choice-card'}>
                <input type="radio" name="level" value={value} checked={level === value}
                  onChange={(e) => setLevel(e.target.value)} />
                <b>{value}</b><small>{sub}</small>
              </label>
            ))}
          </div>
          {problems.level && <div className="field-error" role="alert">{problems.level}</div>}
        </fieldset>

        <label className="check">
          <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />
          {/* Opens in a new tab, so what was typed is not lost */}
          <span>I agree to the <Link to="/terms" target="_blank">Terms</Link> and{' '}
            <Link to="/privacy" target="_blank">Privacy</Link>.</span>
        </label>
        {problems.agree && <div className="field-error" role="alert">{problems.agree}</div>}

        <Button type="submit" disabled={sending}>
          {sending ? <><span className="ring" />Creating your account…</> : 'Create account'}
        </Button>
      </form>

      <p className="center">Already a student here? <Link to="/login">Log in</Link></p>
    </AuthShell>
  );
}
