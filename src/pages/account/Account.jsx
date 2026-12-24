import { Link } from 'react-router';
import { useAuth } from '../../components/auth/useAuth.js';
import Button from '../../components/Button.jsx';
import { SUPPORT_EMAIL } from '../../config.js';

// Shows the student's details. Nothing can be edited at launch.
export default function Account() {
  const { user, logOut } = useAuth();

  if (!user) return null;

  return (
    <main className="page">
      <h1>My account</h1>
      <p><strong>Name:</strong> {user.full_name}</p>
      <p><strong>Email:</strong> {user.email}</p>
      <p><strong>Class:</strong> {user.level}</p>
      <p>Need something changed or deleted? Email {SUPPORT_EMAIL}.</p>

      {/* After this, the page guard sends the student to Log in */}
      <Button onClick={logOut}>Log out</Button>
      <p><Link to="/home">Back to Home</Link></p>
    </main>
  );
}
