/**
 * Universal API Client with automatic JSON parsing and credential handling
 * Supports HttpOnly cookie authentication and standardized error formatting
 */
export async function apiRequest(endpoint, options = {}) {
  const defaultHeaders = {
    'Content-Type': 'application/json',
  };

  const config = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
    credentials: 'include', // Always send and accept HttpOnly cookies
  };

  if (options.body && typeof options.body === 'object' && !(options.body instanceof FormData)) {
    config.body = JSON.stringify(options.body);
  }

  const response = await fetch(endpoint, config);

  // If response is a CSV download, return text/blob directly
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('text/csv')) {
    if (!response.ok) {
      throw new Error('Failed to download CSV export.');
    }
    return response.blob();
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMsg = data?.error?.message || `HTTP ${response.status}: Request failed`;
    const err = new Error(errorMsg);
    err.code = data?.error?.code || 'UNKNOWN_ERROR';
    err.status = response.status;
    err.details = data?.error?.details;
    throw err;
  }

  return data;
}

export const authApi = {
  login: (credentials) => apiRequest('/api/auth/login', { method: 'POST', body: credentials }),
  register: (userData) => apiRequest('/api/auth/register', { method: 'POST', body: userData }),
  logout: () => apiRequest('/api/auth/logout', { method: 'POST' }),
  getMe: () => apiRequest('/api/auth/me', { method: 'GET' }),
};

export const eventApi = {
  list: (params = {}, options = {}) => {
    const cleanParams = Object.entries(params).reduce((acc, [key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        acc[key] = val;
      }
      return acc;
    }, {});
    const query = new URLSearchParams(cleanParams).toString();
    return apiRequest(`/api/events${query ? `?${query}` : ''}`, { method: 'GET', signal: options.signal });
  },
  getById: (id) => apiRequest(`/api/events/${id}`, { method: 'GET' }),
  create: (data) => apiRequest('/api/events', { method: 'POST', body: data }),
  update: (id, data) => apiRequest(`/api/events/${id}`, { method: 'PUT', body: data }),
  publish: (id) => apiRequest(`/api/events/${id}/publish`, { method: 'POST' }),
  cancel: (id) => apiRequest(`/api/events/${id}/cancel`, { method: 'POST' }),
};

export const registrationApi = {
  reminder: (eventId, method = 'GET') => apiRequest(`/api/events/${eventId}/reminder`, { method }),
  register: (eventId) => apiRequest(`/api/events/${eventId}/registrations`, { method: 'POST' }),
  cancel: (eventId) => apiRequest(`/api/events/${eventId}/registrations/me`, { method: 'DELETE' }),
  getMyRegistrations: () => apiRequest('/api/registrations/me', { method: 'GET' }),
};

export const organizerApi = {
  getEvents: () => apiRequest('/api/organizer/events', { method: 'GET' }),
  getParticipants: (eventId) => apiRequest(`/api/organizer/events/${eventId}/participants`, { method: 'GET' }),
  exportCSV: (eventId) => apiRequest(`/api/organizer/events/${eventId}/participants.csv`, { method: 'GET' }),
};

export const adminApi = {
  getSummary: () => apiRequest('/api/admin/summary', { method: 'GET' }),
  getEvents: () => apiRequest('/api/admin/events', { method: 'GET' }),
  getUsers: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/api/admin/users${query ? `?${query}` : ''}`, { method: 'GET' });
  },
  updateRole: (userId, role) => apiRequest(`/api/admin/users/${userId}/role`, { method: 'PATCH', body: { role } }),
  updateStatus: (userId, status) => apiRequest(`/api/admin/users/${userId}/status`, { method: 'PATCH', body: { status } }),
};

export const attendanceApi = {
  openRoom: (eventId) => apiRequest(`/api/attendance/room/${eventId}`, { method: 'GET' }),
  refreshToken: (eventId) => apiRequest(`/api/attendance/room/${eventId}/refresh-token`, { method: 'POST' }),
  getAttendees: (eventId) => apiRequest(`/api/attendance/room/${eventId}/attendees`, { method: 'GET' }),
  checkIn: (eventId, token) => apiRequest('/api/attendance/check-in', { method: 'POST', body: { eventId, token } }),
};

export const roomApi = {
  getRoom: (eventId) => apiRequest(`/api/rooms/${eventId}/room`, { method: 'GET' }),
  getAnnouncements: (eventId) => apiRequest(`/api/rooms/${eventId}/announcements`, { method: 'GET' }),
  createAnnouncement: (eventId, data) => apiRequest(`/api/rooms/${eventId}/announcements`, { method: 'POST', body: data }),
  getResources: (eventId) => apiRequest(`/api/rooms/${eventId}/resources`, { method: 'GET' }),
  addResource: (eventId, data) => apiRequest(`/api/rooms/${eventId}/resources`, { method: 'POST', body: data }),
  getDiscussions: (eventId) => apiRequest(`/api/rooms/${eventId}/discussions`, { method: 'GET' }),
  postDiscussion: (eventId, message) => apiRequest(`/api/rooms/${eventId}/discussions`, { method: 'POST', body: { message } }),
};

export const certificateApi = {
  getMyCertificates: () => apiRequest('/api/certificates/me', { method: 'GET' }),
  verify: (code) => apiRequest(`/api/certificates/verify/${code}`, { method: 'GET' }),
  issueForEvent: (eventId, template, replace, rolls, emailAt) => apiRequest(`/api/certificates/issue/${eventId}`, { method: 'POST', body: { template, replace, rolls, emailAt } }),
};

export const notificationApi = {
  getMyNotifications: () => apiRequest('/api/notifications/me', { method: 'GET' }),
  markAsRead: (id) => apiRequest(`/api/notifications/${id}/read`, { method: 'PATCH' }),
  markAllAsRead: () => apiRequest('/api/notifications/read-all', { method: 'POST' }),
};
