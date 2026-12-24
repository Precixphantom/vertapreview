// A shared button. "...props" passes along extras such as onClick or disabled.
export default function Button({ type = 'button', ...props }) {
  return <button type={type} className="button" {...props} />;
}