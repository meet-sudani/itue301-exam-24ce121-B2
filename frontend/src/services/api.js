const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

/**
 * Helper wrapper around fetch for MediSlot Express API v1.
 * Attaches Authorization Bearer header when token is provided and
 * parses JSON safely, throwing an error object with status and message.
 */
async function request(endpoint, { method = 'GET', body, token } = {}) {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || `Request failed with status ${response.status}`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  login: (credentials) =>
    request('/api/v1/auth/login', { method: 'POST', body: credentials }),

  register: (payload) =>
    request('/api/v1/auth/register', { method: 'POST', body: payload }),

  getDoctors: () => request('/api/v1/doctors'),

  toggleDoctorAvailability: (doctorId, isAvailable, token) =>
    request(`/api/v1/doctors/${doctorId}`, {
      method: 'PATCH',
      body: isAvailable !== undefined ? { isAvailable } : {},
      token,
    }),

  bookAppointment: (payload, token) =>
    request('/api/v1/appointments', { method: 'POST', body: payload, token }),

  getMyAppointments: (token) =>
    request('/api/v1/appointments/my', { token }),

  cancelAppointment: (appointmentId, token) =>
    request(`/api/v1/appointments/${appointmentId}/cancel`, {
      method: 'PATCH',
      token,
    }),

  updateAppointmentStatus: (appointmentId, status, token) =>
    request(`/api/v1/appointments/${appointmentId}/status`, {
      method: 'PATCH',
      body: status ? { status } : {},
      token,
    }),
};
