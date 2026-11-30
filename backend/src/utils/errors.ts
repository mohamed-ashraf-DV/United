export class AppError extends Error {
  constructor(public status: number, public code: string, message: string, public details?: unknown) {
    super(message);
  }
}
export const badRequest = (m = 'Bad request', code = 'BAD_REQUEST') => new AppError(400, code, m);
export const unauthorized = (m = 'Authentication required', code = 'UNAUTHORIZED') => new AppError(401, code, m);
export const forbidden = (m = 'You do not have permission to do this', code = 'FORBIDDEN') => new AppError(403, code, m);
export const notFound = (m = 'Not found', code = 'NOT_FOUND') => new AppError(404, code, m);
export const conflict = (m = 'Conflict', code = 'CONFLICT') => new AppError(409, code, m);
