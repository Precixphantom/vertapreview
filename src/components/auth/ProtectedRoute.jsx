import { Navigate, Outlet } from 'react-router';
import { useAuth } from './useAuth.js';
import Button from '../Button.jsx';
import ErrorBox from '../ErrorBox.jsx';
import Loading from '../Loading.jsx';

// A guard placed in front of pages that need login.
export default function ProtectedRoute() {
  const { token, loading, error, retry, logOut } = useAuth();

  // No token means not logged in, so go to the Log in page.
  if (!token) return <Navigate to="/login" replace />;

  // We have a token and are still fetching the student.
  if (loading) {
    return (
      <main className="page">
        <Loading message="Loading. The server may take a moment to wake up." />
      </main>
    );
  }

  // Fetching failed: let the student retry or log out.
  if (error) {
    return (
      <main className="page">
        <ErrorBox message={error} />
        <Button onClick={retry}>Try again</Button>
        <Button onClick={logOut}>Log out</Button>
      </main>
    );
  }

  // All good: show the page that was asked for.
  return <Outlet />;
}