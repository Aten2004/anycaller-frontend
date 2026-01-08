export const WAREHOUSE_LOCATIONS = {
    MAIN: {
      name: 'คลังใหญ่ (ราษฎร์บูรณะ)',
      address: 'ราษฎร์บูรณะ กรุงเทพฯ',
      schedule: 'จันทร์ และพฤหัสบดี เวลา 9:00-12:00',
      phone: '',
    },
    SECONDARY: {
      name: 'คลังรอง (บรรทัดทอง)',
      address: 'บรรทัดทอง กรุงเทพฯ',
      schedule: 'จันทร์-เสาร์ เวลา 9:00-18:00',
      phone: '',
    },
  } as const;
  
  export const CALL_TYPES = {
    ORDER_CONFIRMATION: 'ยืนยันออร์เดอร์รับสินค้าและสอบถามประเภทสินค้า',
    ROUTE_INQUIRY: 'สอบถามเส้นทางต้นทาง/ปลายทาง',
    CONTACT_ISSUE: 'ปัญหาไม่สามารถติดต่อผู้รับได้',
  } as const;
  
  export const ORDER_STATUSES = {
    PENDING: 'รอการยืนยัน',
    CONFIRMED: 'ยืนยันแล้ว',
    PICKED_UP: 'รับสินค้าแล้ว',
    DELIVERED: 'ส่งถึงปลายทางแล้ว',
    CANCELLED: 'ยกเลิก',
  } as const;