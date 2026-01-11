import api from './api';
import type {
  Order,
  OrderListItem,
  OrdersListResponse,
  OrderCreatePayload,
  OrderStatusUpdateRequest,
  StatusHistoryEntry,
  OrderStatus,
} from '../types/order';

export const ordersService = {
  async listOrders(params?: {
    page?: number;
    page_size?: number;
  }): Promise<OrdersListResponse> {
    const response = await api.get<OrdersListResponse>('/orders', { params });
    return response.data;
  },

  async createOrder(payload: OrderCreatePayload): Promise<Order> {
    const response = await api.post<Order>('/orders', payload);
    return response.data;
  },

  async updateOrderStatus(
    id: number,
    payload: OrderStatusUpdateRequest | { status: OrderStatus }
  ): Promise<Order> {
    // Backend expects { status: OrderStatus, note?: string }
    // Support both { status } and { new_status } for backward compatibility
    const status = 'status' in payload ? payload.status : payload.new_status;
    const backendPayload = {
      status: status,
      note: payload.note || null,
    };
    const response = await api.patch<Order>(`/orders/${id}/status`, backendPayload);
    return response.data;
  },

  async getOrderStatusHistory(id: number): Promise<StatusHistoryEntry[]> {
    const response = await api.get<StatusHistoryEntry[]>(`/orders/${id}/status-history`);
    return response.data;
  },

  async getTodayOrders(): Promise<Order[]> {
    const response = await api.get<Order[]>('/orders/admin/today');
    return response.data;
  },

  async getGuestOrders(guestId: string): Promise<Order[]> {
    const response = await api.get<Order[]>(`/orders/guest/${guestId}`);
    return response.data;
  },

  async getOrder(id: number, guestId?: string): Promise<Order> {
    const params = guestId ? { guest_id: guestId } : {};
    const response = await api.get<Order>(`/orders/${id}`, { params });
    return response.data;
  },

  async updateOrderPayment(
    id: number,
    payload: import('../types/order').OrderPaymentUpdateRequest
  ): Promise<Order> {
    const response = await api.patch<Order>(`/orders/${id}/payment`, payload);
    return response.data;
  },
};

