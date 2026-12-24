// Shown while we wait for the backend.
export default function Loading({ message = 'Loading...' }) {
  return <p role="status">{message}</p>; // "status" lets screen readers announce it
}