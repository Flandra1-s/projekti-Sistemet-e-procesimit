export type OrderStatus = 'NEW' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELED';

export interface OrderItem {
  id: number;
  menu_item_id: number;
  name: string | null;
  unit_price: string;
  quantity: number;
  line_total: string;
}

export type PaymentMethod = 'CASH' | 'CARD';
export type PaymentStatus = 'UNPAID' | 'PAID' | 'REFUNDED';

export interface Order {
  id: number;
  created_at: string;
  status: OrderStatus;
  total_amount: string;
  customer_name?: string | null;
  customer_phone?: string | null;
  customer_email?: string | null;
  guest_id?: string | null;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  paid_at?: string | null;
  transaction_id?: string | null;
  currency?: string;
  notes?: string | null;
  created_by?: string | null;
  items: OrderItem[];
}

export interface OrderListItem {
  id: number;
  created_at: string;
  status: OrderStatus;
  total_amount: string;
}

export interface OrdersListResponse {
  total: number;
  items: OrderListItem[];
}

export interface OrderItemCreate {
  menu_item_id: number;
  quantity: number;
}

export interface OrderCreatePayload {
  items: OrderItemCreate[];
  customer_name?: string;
  customer_phone?: string;
  customer_email?: string;
  guest_id?: string;
  payment_method?: PaymentMethod;
}

export interface OrderStatusUpdateRequest {
  new_status: OrderStatus;
  note?: string | null;
}

export interface StatusHistoryEntry {
  id: number;
  old_status: string | null;
  new_status: string;
  note: string | null;
  changed_at: string;
}

export interface OrderPaymentUpdateRequest {
  payment_method?: PaymentMethod;
  payment_status?: PaymentStatus;
  transaction_id?: string | null;
  paid_at?: string | null;
  notes?: string | null;
}

