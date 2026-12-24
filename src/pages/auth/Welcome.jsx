import { Link, Navigate } from 'react-router';
import { useAuth } from '../../components/auth/useAuth.js';

// The first page a visitor sees.
export default function Welcome() {
  const { token } = useAuth();

  // Logged in students skip straight to Home.
  if (token) return <Navigate to="/home" replace />;

  return (
    <main className="page">
      <h1>Verta</h1>
      {/* Temporary words: replace with the text from the designs */}
      <p>Find university courses that match what you enjoy.</p>

      <Link to="/signup" className="button">Sign up</Link>
      <p>
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </main>
  );
}
