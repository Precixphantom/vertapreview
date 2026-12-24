import { useContext } from 'react';
import { AuthContext } from './authContext.js';

// Pages call useAuth() to get the login information.
export function useAuth() {
  return useContext(AuthContext);
}