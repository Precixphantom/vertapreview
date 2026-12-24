import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../../api/client.js';
import { AuthContext } from './authContext.js';

const TOKEN_KEY = 'verta_token'; // the name we save the token under

// Holds the login information and shares it with everything inside it.
export default function AuthProvider({ children }) {
  // "State" is data React remembers. When it changes, the screen updates.
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(null); // the student's details
  const [error, setError] = useState(null); // message if loading them fails
  const [attempt, setAttempt] = useState(0); // goes up on "Try again"

  // Call after sign up or log in, with the token the backend returned.
  const logIn = useCallback((newToken) => {
    sessionStorage.setItem(TOKEN_KEY, newToken);
    setUser(null);
    setError(null);
    setToken(newToken);
  }, []);

  // Forget everything about the student.
  const logOut = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
    setError(null);
  }, []);

  // An "effect" runs after the screen draws. This one fetches the student.
  useEffect(() => {
    if (!token || user) return undefined; // nothing to fetch
    let cancelled = false; // lets us ignore an answer that arrives too late

    apiRequest('/api/auth/me', { token })
      .then((data) => {
        if (!cancelled) setUser(data.user);
      })
      .catch((err) => {
        if (cancelled) return;
        // 401: the token is bad or expired. 404: the account is gone.
        if (err.status === 401 || err.status === 404) logOut();
        else setError(err.message);
      });

    return () => {
      cancelled = true;
    };
  }, [token, user, attempt, logOut]); // run again when any of these change

  function retry() {
    setError(null);
    setAttempt((count) => count + 1);
  }

  // Fetch the student again, for example after the assessment.
  async function refreshUser() {
    const data = await apiRequest('/api/auth/me', { token });
    setUser(data.user);
  }

  // True while we have a token but no student details yet.
  const loading = Boolean(token) && !user && !error;

  const value = { token, user, loading, error, logIn, logOut, retry, refreshUser };

  return <AuthContext value={value}>{children}</AuthContext>;
}