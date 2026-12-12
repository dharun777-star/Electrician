const BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

export async function request(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const config = {
    ...options,
    headers
  };

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, config);

    // Handle 401 Unauthorized (ignore failed login attempts so login page shows error toast)
    if (response.status === 401 && !endpoint.startsWith('/auth/login')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.dispatchEvent(new Event('auth:expired'));
      throw new Error('Session expired or unauthorized. Please log in again.');
    }

    if (response.status === 204) {
      return null;
    }

    const text = await response.text();
    let data = null;
    if (text && text.trim().length > 0) {
      try {
        data = JSON.parse(text);
      } catch (e) {
        data = text;
      }
    }

    if (!response.ok) {
      let errorMsg = (data && typeof data === 'object' && (data.message || data.error)) || null;
      if (!errorMsg && response.status === 404 && typeof data === 'string' && data.includes('NOT_FOUND')) {
        errorMsg = 'Backend server is not connected to this deployment (API returned 404). Deploy the backend on Render/Railway or set VITE_API_URL.';
      }
      throw new Error(errorMsg || 'Something went wrong');
    }

    return data;
  } catch (err) {
    throw err;
  }
}

export const api = {
  get: (endpoint, params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        query.append(key, val);
      }
    });
    const queryString = query.toString() ? `?${query.toString()}` : '';
    return request(`${endpoint}${queryString}`, { method: 'GET' });
  },

  post: (endpoint, body) => {
    return request(endpoint, {
      method: 'POST',
      body: JSON.stringify(body)
    });
  },

  put: (endpoint, body) => {
    return request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body)
    });
  },

  delete: (endpoint) => {
    return request(endpoint, { method: 'DELETE' });
  }
};
