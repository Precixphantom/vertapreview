// The Account page, and the kinder result for a junior who rated everything 1.
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import App from './App.jsx';
import { startFakeBackend } from './test/fakeBackend.js';

let user;
beforeEach(() => { user = userEvent.setup(); });
afterEach(() => { cleanup(); sessionStorage.clear(); });

const show = (entry) => render(<MemoryRouter initialEntries={[entry]}><AuthProvider><App /></AuthProvider></MemoryRouter>);

// Creates the account through the pretend backend, then opens a page as that student.
async function openAs(level, entry, department) {
  const send = (path, body) => fetch(`x/api${path}`, { method: 'POST', body: JSON.stringify(body) });
  await send('/auth/signup', { full_name: 'Ada Okafor', email: 'ada@example.com', level });
  if (department) await send('/aptitude/department', { department });
  sessionStorage.setItem('verta_token', 'test-token');
  sessionStorage.setItem('verta_user', JSON.stringify({ fullName: 'Ada Okafor', email: 'ada@example.com', level }));
  show(entry);
}

test('a senior sees their department, and can change their name', async () => {
  const backend = startFakeBackend();
  await openAs('SSS', '/account', 'Arts');
  expect(await screen.findByText('Arts')).toBeTruthy();
  await user.click(screen.getByRole('button', { name: 'Change name' }));
  await user.clear(screen.getByLabelText('Full name'));
  await user.click(screen.getByRole('button', { name: 'Save' }));
  expect(screen.getByText('Please tell us your name.')).toBeTruthy();
  await user.type(screen.getByLabelText('Full name'), ' Ada Obi ');
  await user.click(screen.getByRole('button', { name: 'Save' }));
  await screen.findByText('Your name is saved.');
  expect(screen.getByText('Ada Obi')).toBeTruthy();
  expect(JSON.parse(sessionStorage.getItem('verta_user')).fullName).toBe('Ada Obi'); // still there after a refresh
  expect(backend.calls.filter((c) => c.method === 'PATCH')).toHaveLength(1); // the empty name was never sent
});

test('a wrong current password is explained and does not log the student out', async () => {
  startFakeBackend();
  await openAs('JSS', '/account');
  await user.click(screen.getByRole('button', { name: 'Change password' }));
  const form = within(screen.getByRole('form', { name: 'Change password' }));
  await user.type(form.getByLabelText('Current password'), 'not-this-one');
  await user.type(form.getByLabelText('New password'), 'short');
  await user.click(form.getByRole('button', { name: 'Save' }));
  expect(form.getByText('Use at least 8 characters.')).toBeTruthy();
  await user.type(form.getByLabelText('New password'), 'er-no-more');
  await user.click(form.getByRole('button', { name: 'Save' }));
  expect(await form.findByText('Your current password is not right')).toBeTruthy();
  await user.clear(form.getByLabelText('Current password'));
  await user.type(form.getByLabelText('Current password'), 'password123');
  await user.click(form.getByRole('button', { name: 'Save' }));
  expect(await screen.findByText('Your password is changed.')).toBeTruthy();
});

test('a junior who rates everything 1 gets the kinder message, and no suggestion on Account', async () => {
  startFakeBackend({ nothing: true });
  await openAs('JSS', '/assessment');
  for (let i = 1; i <= 6; i += 1) {
    await screen.findAllByText(new RegExp(`Question ${i} of 6`));
    await user.click(screen.getByLabelText('Rating 1'));
    await user.click(screen.getByRole('button', { name: i === 6 ? 'Submit' : 'Next' }));
  }
  await screen.findByText('Where would you like to start?');
  await user.click(screen.getByRole('button', { name: /Commercial/ }));
  await user.click(screen.getByRole('button', { name: 'Confirm my choice' }));
  await screen.findByRole('heading', { name: 'Nothing stood out yet, and that’s okay.' });
  expect(screen.queryByText('Your best fit')).toBeNull();
  expect(screen.queryByText('0 / 100')).toBeNull();
  await user.click(screen.getByRole('link', { name: /Arts/ }));
  expect((await screen.findByRole('tab', { name: 'Arts' })).getAttribute('aria-selected')).toBe('true');
  cleanup();
  show('/account');
  await screen.findByText('JSS');
  expect(screen.queryByText('Suggested department')).toBeNull();
});

test('a junior with a clear result sees the suggested department on Account', async () => {
  startFakeBackend();
  await openAs('JSS', '/account');
  expect(screen.queryByText('Suggested department')).toBeNull(); // not before the test
  cleanup();
  await fetch('x/api/aptitude/submit-ratings', { method: 'POST', body: JSON.stringify({ ratings: [] }) });
  show('/account');
  expect(await screen.findByText('Suggested department')).toBeTruthy();
  expect(screen.getByText('Science')).toBeTruthy();
});
