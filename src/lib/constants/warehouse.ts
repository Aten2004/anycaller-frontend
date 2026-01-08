export const WAREHOUSE_LOCATIONS = {
    MAIN: {
      id: 'main',
      name: 'คลังใหญ่ (ราษฎร์บูรณะ)',
      address: 'ราษฎร์บูรณะ กรุงเทพฯ',
      schedule: 'จันทร์ และพฤหัสบดี เวลา 9:00-12:00',
      phone: '02-XXX-XXXX',
      coordinates: {
        lat: 13.6783,
        lng: 100.5127,
      },
    },
    SECONDARY: {
      id: 'secondary',
      name: 'คลังรอง (บรรทัดทอง)',
      address: 'บรรทัดทอง กรุงเทพฯ',
      schedule: 'จันทร์-เสาร์ เวลา 9:00-18:00',
      phone: '02-XXX-YYYY',
      coordinates: {
        lat: 13.7525,
        lng: 100.5014,
      },
    },
  } as const;
  
  export type WarehouseLocation = keyof typeof WAREHOUSE_LOCATIONS;
  
  export function getWarehouseByName(name: string) {
    return Object.values(WAREHOUSE_LOCATIONS).find(w => w.name.includes(name));
  }
  
  export function getAllWarehouses() {
    return Object.values(WAREHOUSE_LOCATIONS);
  }