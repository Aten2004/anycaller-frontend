// Call Management Types
export interface Call {
    id: string;
    phoneNumber: string;
    callType: 'inbound' | 'outbound';
    status: 'active' | 'ended' | 'missed';
    startTime: Date;
    endTime?: Date;
    duration?: number;
    transcription?: string;
    summary?: string;
    riderId?: string;
    orderId?: string;
    createdAt: Date;
    updatedAt: Date;
  }
  
  // Order Types
  export interface Order {
    id: string;
    orderNumber: string;
    status: 'pending' | 'confirmed' | 'picked_up' | 'delivered' | 'cancelled';
    pickupAddress: string;
    deliveryAddress: string;
    productType: string;
    riderId?: string;
    customerPhone?: string;
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
  }
  
  // Rider Types
  export interface Rider {
    id: string;
    name: string;
    phoneNumber: string;
    vehicleType: string;
    status: 'available' | 'busy' | 'offline';
    currentLocation?: {
      lat: number;
      lng: number;
    };
    createdAt: Date;
    updatedAt: Date;
  }
  
  // API Response Types
  export interface ApiResponse<T> {
    success: boolean;
    data: T;
    message?: string;
    error?: string;
  }
  
  export interface PaginatedResponse<T> {
    items: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }
  
  // Common Types
  export interface Warehouse {
    id: string;
    name: string;
    address: string;
    operatingHours: {
      open: string;
      close: string;
      days: string[];
    };
    contactNumber: string;
  }