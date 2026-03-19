import api from './axios';
import { Order, ApiResponse } from '../types';

export interface CheckoutData {
  addressId: string;
  paymentMethod: string;
  notes?: string;
}

export interface OrdersResponse {
  orders: Order[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const ordersApi = {
  checkout: (data: CheckoutData) => api.post<ApiResponse<Order>>('/orders/checkout', data),
  getOrders: (page = 1, limit = 10) =>
    api.get<ApiResponse<OrdersResponse>>('/orders', {
      params: { page, limit },
    }),
  getOrder: (id: string) => api.get<ApiResponse<Order>>(`/orders/${id}`),
  cancelOrder: (id: string) => api.post<ApiResponse<Order>>(`/orders/${id}/cancel`),

  // Admin
  getAllOrders: (page = 1, limit = 20, status?: string) =>
    api.get<ApiResponse<OrdersResponse>>('/orders/admin/all', {
      params: { page, limit, status },
    }),
  getOrderAdmin: (id: string) => api.get<ApiResponse<Order>>(`/orders/admin/${id}`),
  updateOrderStatus: (id: string, data: { status: string; paymentStatus?: string }) =>
    api.patch<ApiResponse<Order>>(`/orders/admin/${id}/status`, data),
  getDashboardStats: () => api.get('/orders/admin/stats'),
};
