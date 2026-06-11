import axios, { type InternalAxiosRequestConfig } from 'axios';

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

interface RefreshResponse {
  access_token: string;
  refresh_token: string;
  refresh_token_expires: string;
}

const envBaseURL = import.meta.env.VITE_API_BASE_URL as string | undefined;

let baseURL: string;
if (envBaseURL) {
  baseURL = envBaseURL;
} else {
  baseURL = 'http://localhost:3000/v1';
}

const PUBLIC_AUTH_PATHS = ['/auth/login', '/auth/verify-otp', '/auth/refresh'];

export const http = axios.create({
  baseURL,
});

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise: Promise<string> | null = null;

async function refreshAccessToken(): Promise<string> {
  const refreshToken = localStorage.getItem('refreshToken');
  if (!refreshToken) {
    throw new Error('NO_REFRESH_TOKEN');
  }

  const response = await axios.post<RefreshResponse>(`${baseURL}/auth/refresh`, { refreshToken });

  localStorage.setItem('token', response.data.access_token);
  localStorage.setItem('refreshToken', response.data.refresh_token);

  return response.data.access_token;
}

http.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const isPublicAuthPath = PUBLIC_AUTH_PATHS.some((path) => originalRequest?.url?.includes(path));

    if (error.response?.status !== 401 || !originalRequest || originalRequest._retry || isPublicAuthPath) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = refreshAccessToken().finally(() => {
          refreshPromise = null;
        });
      }

      const newToken = await refreshPromise;
      originalRequest.headers.Authorization = `Bearer ${newToken}`;
      return http(originalRequest);
    } catch {
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      window.location.href = '/';
      return Promise.reject(error);
    }
  },
);
