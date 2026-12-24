import { useState } from 'react';
import { Link, Navigate } from 'react-router';
import { apiRequest } from '../../api/client.js';
import { useAuth } from '../../components/auth/useAuth.js';
import Button from '../../components/Button.jsx';
import TextField from '../../components/TextField.jsx';
import PasswordField from '../../components/PasswordField.jsx';
import Loading from '../../components/Loading.jsx';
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

  // Once logged in, go to Home.
  if (token) return <Navigate to="/home" replace />;

  async function handleSubmit(event) {
    event.preventDefault(); // stop the browser reloading the page
    setError('');

    // A name made only of spaces passes "required", so check it here.
    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }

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
    <main className="page">
      <h1>Sign up</h1>

      <form onSubmit={handleSubmit}>
        <TextField
          label="Full name"
          autoComplete="name"
          maxLength={150}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          maxLength={150}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <PasswordField
          label="Password (at least 8 characters)"
          autoComplete="new-password"
          minLength={8}
          maxLength={72}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <div className="field">
          <label htmlFor="level">Class</label>
          <select id="level" value={level} onChange={(e) => setLevel(e.target.value)} required>
            <option value="" disabled>Choose your class</option>
            <option value="JSS">Junior secondary (JSS)</option>
            <option value="SSS">Senior secondary (SSS)</option>
          </select>
        </div>

        <label className="check">
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
            required
          />
          {/* Opens in a new tab, so what was typed is not lost */}
          <span>
            I agree to the <Link to="/terms" target="_blank">Terms</Link> and{' '}
            <Link to="/privacy" target="_blank">Privacy Policy</Link>.
          </span>
        </label>

        <ErrorBox message={error} />
        {sending && <Loading message="Creating your account. This can take a moment." />}

        <Button type="submit" disabled={sending}>Sign up</Button>
      </form>

      <p>
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </main>
  );
}
