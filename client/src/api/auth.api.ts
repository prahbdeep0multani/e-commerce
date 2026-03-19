import api from './axios';
import { User } from '../types';

export const authApi = {
  register: (data: { email: string; password: string; firstName: string; lastName: string }) =>
    api.post<{ success: boolean; data: { user: User; accessToken: string } }>(
      '/auth/register',
      data,
    ),

  login: (data: { email: string; password: string }) =>
    api.post<{ success: boolean; data: { user: User; accessToken: string } }>('/auth/login', data),

  logout: () => api.post('/auth/logout'),

  me: () => api.get<{ success: boolean; data: User }>('/auth/me'),
};
