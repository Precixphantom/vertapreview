// Shown while we wait for the backend.
export default function Loading({ message = 'Loading...' }) {
  // "status" lets screen readers announce it
  return <p role="status" className="loading">{message}</p>;
}
