import { useId, useState } from 'react';

// A password box with an eye button to show or hide what's typed.
export default function PasswordField({ label, error, ...props }) {
  const id = useId(); // links the label to the box
  const [visible, setVisible] = useState(false); // hidden to begin with

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>

      <div className="password-box">
        {/* "text" shows the characters, "password" shows dots */}
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          {...props}
          type={visible ? 'text' : 'password'}
          autoCapitalize="none"
          spellCheck="false"
        />

        {/* type="button" stops the eye from submitting the form */}
        <button
          type="button"
          className="eye"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? 'Hide password' : 'Show password'} // read aloud by screen readers
        >
          {/* The eye is a small drawing made with SVG */}
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
            <circle cx="12" cy="12" r="3" />
            {/* A line through the eye means "click to hide" */}
            {visible && <line x1="4" y1="4" x2="20" y2="20" />}
          </svg>
        </button>
      </div>
      {error && <div className="field-error" role="alert">{error}</div>}
    </div>
  );
}
