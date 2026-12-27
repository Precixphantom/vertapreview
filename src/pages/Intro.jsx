import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BackBar, Button } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { api } from '../api/client.js';
import { TRACKS } from '../config/settings.js';

export default function Intro() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data } = useFetch(api.questions);
  const [dept, setDept] = useState(sessionStorage.getItem('verta_dept') || '');
  const count = data ? data.sections.reduce((n, s) => n + s.questions.length, 0) : null;
  const isSSS = user?.level === 'SSS';

  const start = () => {
    if (isSSS) sessionStorage.setItem('verta_dept', dept);
    navigate('/assessment');
  };

  return (
    <main className="page narrow">
      <BackBar title="Before you start" to="/home" />
      <h1 className="title">Let’s find your best fit</h1>
      <p className="muted">Rate how much each activity sounds like you. Verta turns your answers into your best track.</p>
      <ul className="ticks">
        <li>{count ? `${count} short questions` : 'Short questions about what you enjoy'}</li>
        <li>No right or wrong answers</li>
        <li>You can take it once. Your result is saved.</li>
      </ul>
      {isSSS && (
        <fieldset className="card pad">
          <legend>Which department are you in at school?</legend>
          <div className="pills">
            {TRACKS.map((t) => (
              <button key={t.key} type="button" aria-pressed={dept === t.key} className={`pill${dept === t.key ? ' on' : ''}`} onClick={() => setDept(t.key)}>{t.label}</button>
            ))}
          </div>
        </fieldset>
      )}
      <div className="spacer" />
      <Button onClick={start} disabled={isSSS && !dept}>Start</Button>
    </main>
  );
}
