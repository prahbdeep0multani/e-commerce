import api from './axios';
import { Cart, ApiResponse } from '../types';

export const cartApi = {
  getCart: () => api.get<ApiResponse<Cart>>('/cart'),
  addItem: (productId: string, quantity: number) =>
    api.post<ApiResponse<Cart>>('/cart/items', { productId, quantity }),
  updateItem: (productId: string, quantity: number) =>
    api.patch<ApiResponse<Cart>>(`/cart/items/${productId}`, { quantity }),
  removeItem: (productId: string) => api.delete<ApiResponse<Cart>>(`/cart/items/${productId}`),
  clearCart: () => api.delete('/cart'),
};
