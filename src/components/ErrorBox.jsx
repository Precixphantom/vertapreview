// Shows an error. It shows nothing if there is no message.
export default function ErrorBox({ message }) {
  if (!message) return null;

  return (
    <p className="error-box" role="alert">
      {message}
    </p>
  );
}