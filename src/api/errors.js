export class ApiError extends Error {
  constructor(message, status, code) {
    super(message);
    this.status = status; // 0 means "could not reach the server" (offline)
    this.code = code; // extra label from the backend, for example DEPARTMENT_NEEDED
  }
}
