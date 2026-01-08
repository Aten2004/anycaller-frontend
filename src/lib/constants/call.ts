export const CALL_TYPES = {
    ORDER_CONFIRMATION: {
      id: 'order_confirmation',
      label: 'ยืนยันออร์เดอร์รับสินค้าและสอบถามประเภทสินค้า',
      priority: 'high',
    },
    ROUTE_INQUIRY: {
      id: 'route_inquiry',
      label: 'สอบถามเส้นทางต้นทาง/ปลายทาง',
      priority: 'medium',
    },
    CONTACT_ISSUE: {
      id: 'contact_issue',
      label: 'ปัญหาไม่สามารถติดต่อผู้รับได้',
      priority: 'high',
    },
    GENERAL_INQUIRY: {
      id: 'general_inquiry',
      label: 'สอบถามทั่วไป',
      priority: 'low',
    },
  } as const;
  
  export type CallType = keyof typeof CALL_TYPES;
  
  export function getCallTypeLabel(type: CallType): string {
    return CALL_TYPES[type].label;
  }
  
  export function getCallTypesByPriority(priority: 'high' | 'medium' | 'low') {
    return Object.entries(CALL_TYPES)
      .filter(([_, value]) => value.priority === priority)
      .map(([key, value]) => ({ key, ...value }));
  }