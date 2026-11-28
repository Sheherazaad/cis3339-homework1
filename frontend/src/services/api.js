// Thin wrapper around fetch for the Express REST API.
// In production the API is served from the same origin; in development the
// Vite dev server proxies /api to http://localhost:3000.
const API_BASE = '/api';

export class ApiError extends Error {
  constructor(message, status = 0, details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

async function request(path, { method = 'GET', body } = {}) {
  const options = { method, headers: { Accept: 'application/json' } };
  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, options);
  } catch {
    throw new ApiError('Cannot reach the server. Make sure the backend is running and try again.');
  }

  const isJson = response.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await response.json().catch(() => null) : null;

  if (!response.ok) {
    throw new ApiError(data?.error || `Request failed (HTTP ${response.status}).`, response.status, data?.details);
  }
  return data;
}

const encode = encodeURIComponent;

export const studentsApi = {
  list: (search = '') => request(`/students${search ? `?search=${encode(search)}` : ''}`),
  create: (student) => request('/students', { method: 'POST', body: student }),
  remove: (studentId) => request(`/students/${encode(studentId)}`, { method: 'DELETE' }),
};

export const coursesApi = {
  list: () => request('/courses'),
  create: (course) => request('/courses', { method: 'POST', body: course }),
  remove: (courseId) => request(`/courses/${encode(courseId)}`, { method: 'DELETE' }),
  roster: (courseId) => request(`/courses/${encode(courseId)}/students`),
};

export const enrollmentsApi = {
  create: (studentId, courseId) => request('/enrollments', { method: 'POST', body: { studentId, courseId } }),
};
