export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status; // 0 means "could not reach the server" (offline)
  }
}
