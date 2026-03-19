import api from './axios';
import { Product, ApiResponse } from '../types';

export interface ProductsQuery {
  search?: string;
  categoryId?: string;
  categorySlug?: string;
  minPrice?: number;
  maxPrice?: number;
  featured?: boolean;
  sort?: 'price_asc' | 'price_desc' | 'newest' | 'name_asc';
  page?: number;
  limit?: number;
}

export interface ProductsResponse {
  products: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const productsApi = {
  getAll: (params?: ProductsQuery) =>
    api.get<ApiResponse<ProductsResponse>>('/products', { params }),

  getFeatured: () => api.get<ApiResponse<Product[]>>('/products/featured'),

  getBySlug: (slug: string) => api.get<ApiResponse<Product>>(`/products/${slug}`),

  create: (data: Partial<Product>) => api.post<ApiResponse<Product>>('/products', data),

  update: (id: string, data: Partial<Product>) =>
    api.patch<ApiResponse<Product>>(`/products/${id}`, data),

  delete: (id: string) => api.delete(`/products/${id}`),

  updateStock: (id: string, stock: number) => api.patch(`/products/${id}/stock`, { stock }),

  addImage: (id: string, formData: FormData) =>
    api.post(`/products/${id}/images`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  deleteImage: (id: string, imageId: string) => api.delete(`/products/${id}/images/${imageId}`),
};
