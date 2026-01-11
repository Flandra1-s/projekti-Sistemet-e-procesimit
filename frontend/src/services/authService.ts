import api from './api';
import type { User, LoginCredentials, RegisterData, TokenResponse } from '../types/auth';

export const authService = {
  async login(credentials: LoginCredentials): Promise<TokenResponse> {
    console.log('[AuthService] Login request:', {
      username: credentials.username,
      password: '***', // Never log actual password
      endpoint: '/auth/login',
    });
    
    try {
      const response = await api.post<TokenResponse>('/auth/login', credentials);
      
      console.log('[AuthService] Login response:', {
        status: response.status,
        hasToken: !!response.data.access_token,
        user: response.data.user ? {
          id: response.data.user.id,
          username: response.data.user.username,
          role: response.data.user.role,
        } : null,
      });
      
      // Store token in localStorage
      if (response.data.access_token) {
        localStorage.setItem('access_token', response.data.access_token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        console.log('[AuthService] Token and user stored in localStorage');
      }
      return response.data;
    } catch (error: any) {
      console.error('[AuthService] Login error:', {
        message: error?.message,
        status: error?.response?.status,
        statusText: error?.response?.statusText,
        detail: error?.response?.data?.detail,
      });
      throw error;
    }
  },

  async register(data: RegisterData): Promise<User> {
    const response = await api.post<User>('/auth/register', data);
    return response.data;
  },

  async getCurrentUser(): Promise<User> {
    const response = await api.get<User>('/auth/me');
    return response.data;
  },

  logout(): void {
    // Remove all possible auth-related keys from localStorage
    localStorage.removeItem('access_token');
    localStorage.removeItem('token');
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    // Clear any other auth-related data
    localStorage.removeItem('auth_user');
    localStorage.removeItem('auth_data');
  },

  getToken(): string | null {
    return localStorage.getItem('access_token');
  },

  getUser(): User | null {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  },

  isAuthenticated(): boolean {
    return this.getToken() !== null;
  },

  setGuestMode(isGuest: boolean): void {
    if (isGuest) {
      localStorage.setItem('guest_mode', 'true');
    } else {
      localStorage.removeItem('guest_mode');
    }
  },

  isGuestMode(): boolean {
    return localStorage.getItem('guest_mode') === 'true';
  },

  clearGuestMode(): void {
    localStorage.removeItem('guest_mode');
  },
};

