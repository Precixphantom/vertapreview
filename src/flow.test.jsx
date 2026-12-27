// Walks through the main journey with the fake backend:
// sign up -> intro -> assessment -> result -> home.
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import App from './App.jsx';

test('student can sign up, take the assessment and see courses', async () => {
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={['/']}>
      <AuthProvider><App /></AuthProvider>
    </MemoryRouter>
  );

  await user.click(screen.getAllByRole('link', { name: 'Sign up' })[0]);
  await user.type(screen.getByLabelText('Full name'), 'Ada Okafor');
  await user.type(screen.getByLabelText('Email'), 'ada@example.com');
  await user.type(screen.getByLabelText('Password'), 'password123');
  await user.click(screen.getByLabelText(/JSS/));
  await user.click(screen.getByLabelText(/I agree/));
  await user.click(screen.getByRole('button', { name: 'Create account' }));

  expect(await screen.findByText('Let’s find your best fit', {}, { timeout: 4000 })).toBeTruthy();
  await user.click(screen.getByRole('button', { name: 'Start' }));

  for (let i = 0; i < 10; i++) {
    await screen.findByText(/Question \d+ of 10/, {}, { timeout: 4000 });
    const choices = screen.queryAllByRole('radio');
    // multiple-choice question: pick A. Rating question: 5 for science-type, 2 for the rest.
    if (choices.length) await user.click(choices[0]);
    else await user.click(screen.getByLabelText(i % 3 === 0 ? 'Rating 5' : 'Rating 2'));
    await user.click(screen.getByRole('button', { name: i === 9 ? 'Submit' : 'Next' }));
    const cont = screen.queryByRole('button', { name: 'Continue' });
    if (cont) await user.click(cont);
  }

  expect(await screen.findByText('Your best fit', {}, { timeout: 4000 })).toBeTruthy();
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Science');
  await user.click(screen.getByRole('button', { name: 'See courses for you' }));
  expect(await screen.findByText('Hi, Ada', {}, { timeout: 4000 })).toBeTruthy();
  expect(await screen.findByText('Medicine and Surgery', {}, { timeout: 4000 })).toBeTruthy();
}, 30000);
