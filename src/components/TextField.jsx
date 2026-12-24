import { useId } from 'react';

// A label with its input box.
export default function TextField({ label, ...props }) {
  const id = useId(); // a unique ID that links the label to the box

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} {...props} />
    </div>
  );
}