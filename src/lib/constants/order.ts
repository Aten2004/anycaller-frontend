export const ORDER_STATUSES = {
    PENDING: {
      id: 'pending',
      label: 'รอการยืนยัน',
      color: 'yellow',
      bgColor: 'bg-yellow-100',
      textColor: 'text-yellow-800',
    },
    CONFIRMED: {
      id: 'confirmed',
      label: 'ยืนยันแล้ว',
      color: 'blue',
      bgColor: 'bg-blue-100',
      textColor: 'text-blue-800',
    },
    PICKED_UP: {
      id: 'picked_up',
      label: 'รับสินค้าแล้ว',
      color: 'purple',
      bgColor: 'bg-purple-100',
      textColor: 'text-purple-800',
    },
    IN_TRANSIT: {
      id: 'in_transit',
      label: 'กำลังจัดส่ง',
      color: 'indigo',
      bgColor: 'bg-indigo-100',
      textColor: 'text-indigo-800',
    },
    DELIVERED: {
      id: 'delivered',
      label: 'ส่งถึงปลายทางแล้ว',
      color: 'green',
      bgColor: 'bg-green-100',
      textColor: 'text-green-800',
    },
    CANCELLED: {
      id: 'cancelled',
      label: 'ยกเลิก',
      color: 'red',
      bgColor: 'bg-red-100',
      textColor: 'text-red-800',
    },
    FAILED: {
      id: 'failed',
      label: 'ส่งไม่สำเร็จ',
      color: 'gray',
      bgColor: 'bg-gray-100',
      textColor: 'text-gray-800',
    },
  } as const;
  
  export type OrderStatus = keyof typeof ORDER_STATUSES;
  
  export function getOrderStatusBadgeClass(status: OrderStatus): string {
    const statusInfo = ORDER_STATUSES[status];
    return `${statusInfo.bgColor} ${statusInfo.textColor}`;
  }
  
  export function getNextPossibleStatuses(currentStatus: OrderStatus): OrderStatus[] {
    const transitions: Record<OrderStatus, OrderStatus[]> = {
      PENDING: ['CONFIRMED', 'CANCELLED'],
      CONFIRMED: ['PICKED_UP', 'CANCELLED'],
      PICKED_UP: ['IN_TRANSIT', 'CANCELLED'],
      IN_TRANSIT: ['DELIVERED', 'FAILED'],
      DELIVERED: [],
      CANCELLED: [],
      FAILED: ['IN_TRANSIT'],
    };
    
    return transitions[currentStatus] || [];
  }