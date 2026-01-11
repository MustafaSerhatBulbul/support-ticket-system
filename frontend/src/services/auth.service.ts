import { api, ApiError } from './api';
import type { AuthResponse, LoginCredentials, SignupCredentials } from '../types';

export const authService = {
  async signup(credentials: SignupCredentials): Promise<AuthResponse> {
    try {
      return await api.post<AuthResponse>('/auth/signup', credentials);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new Error('Kayıt başarısız');
    }
  },

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      return await api.post<AuthResponse>('/auth/login', credentials);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new Error('Giriş başarısız');
    }
  },

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getStoredUser() {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch {
        return null;
      }
    }
    return null;
  },

  storeAuth(user: unknown, token: string): void {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  },
};

