/**
 * Centralized API error parser.
 * Returns { msg, isRateLimit } for clean handling in components.
 */
export const parseApiError = (err) => {
  const status = err?.response?.status;
  const serverMsg = err?.response?.data?.error || err?.response?.data?.message;

  if (status === 429) return { msg: 'Too many requests. Wait and try again.', isRateLimit: true };
  if (status === 401) return { msg: 'Unauthorized. Please log in again.', isRateLimit: false };
  if (status === 403) return { msg: 'Forbidden. You do not have permission.', isRateLimit: false };
  if (status === 404) return { msg: serverMsg || 'Resource not found.', isRateLimit: false };
  if (status === 400) return { msg: serverMsg || 'Invalid input. Please check your data.', isRateLimit: false };
  return { msg: serverMsg || err?.message || 'An unexpected error occurred.', isRateLimit: false };
};
