import { Link } from 'react-router';
import { useAuth } from '../../components/auth/useAuth.js';

// The page a student lands on after logging in.
export default function Home() {
  const { user } = useAuth();

  // Nothing to show until the student's details are here.
  if (!user) return null;

  const firstName = user.full_name.trim().split(' ')[0];

  return (
    <main className="page">
      <h1>Hello, {firstName}</h1>

      {/* assessment_locked means the assessment is already done */}
      {user.assessment_locked ? (
        <>
          <p>Your recommended track: <strong>{user.recommended_track}</strong></p>
          <Link to="/result" className="button">See my result</Link>
          <p><Link to="/courses">Explore courses</Link></p>
        </>
      ) : (
        <>
          <p>Find out which track suits you. You can only take the assessment once.</p>
          <Link to="/start" className="button">Start assessment</Link>
        </>
      )}

      <p><Link to="/account">My account</Link></p>
    </main>
  );
}
