// Walks through the main journeys with a pretend backend:
// sign up -> before you start -> questions -> result -> home.
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import App from './App.jsx';
import { startFakeBackend } from './test/fakeBackend.js';

let user;
let backend;
beforeEach(() => { sessionStorage.clear(); user = userEvent.setup(); backend = startFakeBackend(); });
afterEach(cleanup);

async function signUp(level) {
  render(
    <MemoryRouter initialEntries={['/signup']}>
      <AuthProvider><App /></AuthProvider>
    </MemoryRouter>
  );
  await user.type(screen.getByLabelText('Full name'), 'Ada Okafor');
  await user.type(screen.getByLabelText('Email'), 'ada@example.com');
  await user.type(screen.getByLabelText('Password'), 'password123');
  await user.click(screen.getByLabelText(new RegExp(level)));
  await user.click(screen.getByLabelText(/I agree/));
  await user.click(screen.getByRole('button', { name: 'Create account' }));
  await screen.findByRole('button', { name: 'Start' });
}

async function answerAll(total) {
  for (let i = 1; i <= total; i++) {
    await screen.findAllByText(new RegExp(`Question ${i} of ${total}`));
    await user.click(screen.getByLabelText('Rating 4'));
    await user.click(screen.getByRole('button', { name: i === total ? 'Submit' : 'Next' }));
  }
}

test('junior gets a department suggestion', async () => {
  await signUp('JSS');
  expect(screen.getByText('6 short questions')).toBeTruthy();
  expect(screen.queryByText(/Which department/)).toBeNull();
  await user.click(screen.getByRole('button', { name: 'Start' }));
  await answerAll(6);
  await screen.findByText('Your best fit');
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Science');
  await user.click(screen.getByRole('button', { name: 'See courses for you' }));
  expect(await screen.findByText('Medicine & Surgery')).toBeTruthy();
});

test('senior in a ready department sees the top 3 groups, then Explore more', async () => {
  await signUp('SSS');
  expect(screen.getByRole('button', { name: 'Start' }).disabled).toBe(true); // must pick a department first
  await user.click(screen.getByRole('button', { name: 'Arts' }));
  await user.click(screen.getByRole('button', { name: 'Start' }));
  await answerAll(4);
  await screen.findByText('Areas to explore');

  // The department was saved before the questions were asked for.
  const paths = backend.calls.map((c) => c.path);
  expect(paths.indexOf('/aptitude/department')).toBeLessThan(paths.indexOf('/aptitude/items'));

  const more = screen.getByRole('region', { name: 'Explore more' });
  expect(within(more).getByText('History')).toBeTruthy();
  expect(within(more).queryByText('Media')).toBeNull();
  expect(screen.queryByText(/best fit/i)).toBeNull(); // seniors are not given a department

  await user.click(screen.getByRole('button', { name: 'See all Arts courses' }));
  expect((await screen.findByRole('tab', { name: 'Arts' })).getAttribute('aria-selected')).toBe('true');
});

test('senior in a department that is not ready keeps the old test and result', async () => {
  await signUp('SSS');
  await user.click(screen.getByRole('button', { name: 'Science' }));
  await user.click(screen.getByRole('button', { name: 'Start' }));
  await answerAll(6);
  expect(await screen.findByText(/This matches the department you’re in: Science/)).toBeTruthy();
});
