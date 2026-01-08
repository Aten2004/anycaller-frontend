import { ORDER_STATUSES } from '@/lib/constants';

export type OrderStatus = keyof typeof ORDER_STATUSES;

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  customerName: string;
  customerPhone: string;
  pickupAddress: string;
  deliveryAddress: string;
  warehouse: 'MAIN' | 'SECONDARY';
  items: OrderItem[];
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  weight?: number;
  dimensions?: {
    length: number;
    width: number;
    height: number;
  };
}