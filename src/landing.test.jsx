import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import App from './App.jsx';

test('landing page shows the launch countdown, Scholar as coming soon, and switches theme', async () => {
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={['/']}>
      <AuthProvider><App /></AuthProvider>
    </MemoryRouter>
  );
  expect(screen.getByText('VERTA LAUNCHES IN')).toBeTruthy();
  expect(screen.getByRole('timer')).toBeTruthy();
  expect(screen.getByText('Coming soon')).toBeTruthy();
  expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('Plan it.');
  await user.click(screen.getByRole('button', { name: 'Switch to Day theme' }));
  expect(document.documentElement.dataset.theme).toBe('day');
  await user.click(screen.getByRole('button', { name: 'Switch to Night theme' }));
  expect(document.documentElement.dataset.theme).toBe('night');
});
