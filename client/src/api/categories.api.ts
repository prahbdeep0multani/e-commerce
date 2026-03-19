import api from './axios';
import { Category, ApiResponse } from '../types';

export const categoriesApi = {
  getAll: () => api.get<ApiResponse<Category[]>>('/categories'),
  getBySlug: (slug: string) => api.get<ApiResponse<Category>>(`/categories/${slug}`),
  create: (data: Partial<Category>) => api.post<ApiResponse<Category>>('/categories', data),
  update: (id: string, data: Partial<Category>) =>
    api.patch<ApiResponse<Category>>(`/categories/${id}`, data),
  delete: (id: string) => api.delete(`/categories/${id}`),
};
