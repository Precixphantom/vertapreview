// The cut-off review page, and what a student sees after a mark is approved.
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import App from './App.jsx';

const mark = (id, extra) => ({ id, university: 'University of Lagos', university_id: 1, raw_course: 'LAW', course: 'Law', course_university_id: 9,
  session: '2026/2027', category: 'merit', aggregate_cutoff: 79.125, utme_cutoff: null, post_utme_cutoff: null, live_mark: null,
  source_url: 'https://unilag.edu.ng/marks', reviewed_by: null, ...extra });
let marks;
let runs;
let calls;
let reviewer;

beforeEach(() => {
  sessionStorage.setItem('verta_token', 't');
  sessionStorage.setItem('verta_user', JSON.stringify({ fullName: 'Mary' }));
  reviewer = true;
  calls = [];
  runs = [{ source: 'UI', ok: false, message: 'The page answered with status 404', finished_at: new Date().toISOString() }];
  marks = [mark(1), mark(2, { raw_course: 'TAX', course: null, course_university_id: null }),
    mark(3, { university: 'Lagos State University', category: 'utme_all', course: null, course_university_id: null, aggregate_cutoff: null, utme_cutoff: 195 })];
  globalThis.fetch = async (url, { method = 'GET', body } = {}) => {
    const path = url.split('/api')[1] ?? '/';
    calls.push([method, path, body && JSON.parse(body)]);
    const reply = (data, status = 200) => ({ ok: status < 400, status, json: async () => data });
    if (path === '/auth/me') return reply({ user: { is_reviewer: reviewer } });
    if (path.startsWith('/review') && !reviewer) return reply({ error: 'No' }, 403);
    if (path.startsWith('/review/cutoffs?')) return reply({ marks: path.endsWith('pending') ? marks : [], runs, counts: {} });
    if (path === '/review/universities/1/courses') return reply({ courses: [{ course_university_id: 7, name: 'Accounting' }] });
    if (path === '/courses/2') return reply({ id: 2, name: 'Law', primary_track: 'Arts' });
    if (path === '/courses/2/universities') return reply({ universities: [
      { name: 'AAU', type: 'State', utme_cutoff: 260, post_utme_cutoff: null, utme_session: '2026/2027', utme_updated_at: '2026-12-31T10:00:00Z', utme_is_general: false },
      { name: 'LASU', type: 'State', utme_cutoff: 195, utme_session: '2026/2027', utme_is_general: true },
      { name: 'BU', type: 'Private', utme_cutoff: null },
    ] });
    return reply({});
  };
});
afterEach(() => { cleanup(); sessionStorage.clear(); });
const open = (path) => render(<MemoryRouter initialEntries={[path]}><AuthProvider><App /></AuthProvider></MemoryRouter>);
const card = (text) => screen.getByText(text).closest('.review-mark');

test('a reviewer opens the page from Account, sees crawler problems and approves a mark', async () => {
  const user = userEvent.setup();
  open('/account');
  await user.click(await screen.findByRole('link', { name: 'Check cut-off marks' }));
  await screen.findByText('79.125 / 100');
  expect(screen.getByText(/status 404/)).toBeTruthy();
  expect(screen.getByText('UTME 195 / 400')).toBeTruthy();
  expect(screen.queryByText(/TAX/)).toBeNull(); // not matched, so it is in the other list
  await user.click(within(card('Law')).getByRole('button', { name: 'Approve' }));
  expect(calls.at(-1)).toEqual(['POST', '/review/cutoffs/1/approve', undefined]);
  expect(screen.queryByText('79.125 / 100')).toBeNull();
});

test('an unmatched mark cannot be approved until a course is picked', async () => {
  const user = userEvent.setup();
  open('/review');
  await user.click(await screen.findByRole('button', { name: 'No Verta course yet (1)' }));
  expect(screen.getByRole('button', { name: 'Approve' }).disabled).toBe(true);
  await user.click(screen.getByRole('button', { name: 'Match to a course' }));
  await user.selectOptions(await screen.findByRole('combobox'), 'Accounting');
  await user.click(screen.getByRole('button', { name: 'Approve' }));
  expect(calls.at(-1)).toEqual(['POST', '/review/cutoffs/2/approve', { course_university_id: 7 }]);
});

test('the page says when the crawler has stopped', async () => {
  runs[0].finished_at = '2026-01-01T06:00:00Z';
  open('/review');
  expect(await screen.findByText(/It should run every week/)).toBeTruthy();
});

test('a student sees no link and cannot open the page', async () => {
  reviewer = false;
  open('/account');
  await screen.findByText('Profile');
  expect(screen.queryByText('Check cut-off marks')).toBeNull();
  cleanup();
  open('/review');
  expect(await screen.findByText('This page is for the review team')).toBeTruthy();
});

test('a course page tells a course mark and a school minimum apart', async () => {
  open('/courses/2');
  expect(await screen.findByText('UTME cut-off · 260 / 400 · 2026/2027')).toBeTruthy();
  expect(screen.getByText('Last updated 31 Dec 2026')).toBeTruthy();
  expect(screen.getByText('Lowest UTME this school accepts · 195 / 400 · 2026/2027')).toBeTruthy();
  expect(screen.getAllByText('Not verified yet').length).toBe(1);
});
