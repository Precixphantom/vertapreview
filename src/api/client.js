// The one place where the app talks to the Verta backend.

// The backend address, read from the .env file.
const BASE_URL = import.meta.env.VITE_API_URL;

// Our own error type, so pages get a message and the status code.
export class ApiError extends Error {
  constructor(message, status) {
    super(message); // let the normal Error store the message
    this.name = 'ApiError';
    this.status = status; // for example 401. We use 0 for "no connection"
  }
}

// path: e.g. '/api/auth/login'
// method: 'GET' to ask for data, 'POST' to send it
// body: the data to send, if any
// token: proof that the user is logged in, if needed
export async function apiRequest(path, { method = 'GET', body, token } = {}) {
  // Headers are extra notes sent along with a request.
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    // fetch sends the request. await means "wait for the answer".
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined, // turn data into JSON text
    });
  } catch {
    // We only get here if no answer arrived at all.
    throw new ApiError('Could not reach Verta. Check your internet and try again.', 0);
  }

  // Turn the JSON answer back into data. Use null if it isn't JSON.
  const data = await response.json().catch(() => null);

  // response.ok is false for codes like 400, 401 or 500.
  if (!response.ok) {
    // Your backend uses "message" in some places and "error" in others.
    const message = data?.message || data?.error || 'Something went wrong. Please try again.';
    throw new ApiError(message, response.status);
  }

  return data;
}