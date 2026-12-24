import { Navigate, Outlet } from 'react-router';
import { useAuth } from './useAuth.js';

// A guard placed in front of pages that need login.
export default function ProtectedRoute() {
  const { token, loading, error, retry, logOut } = useAuth();

  // No token means not logged in, so go to the Log in page.
  if (!token) return <Navigate to="/login" replace />;

  // We have a token and are still fetching the student.
  if (loading) return <p>Loading. The server may take a moment to wake up.</p>;

  // Fetching failed: let the student retry or log out.
  if (error) {
    return (
      <div>
        <p>{error}</p>
        <button type="button" onClick={retry}>Try again</button>
        <button type="button" onClick={logOut}>Log out</button>
      </div>
    );
  }

  // All good: show the page that was asked for.
  return <Outlet />;
}