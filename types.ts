
export interface Fault {
  id: string;
  description: string;
  faultImage?: string; // Base64 string
  invoiceImage?: string; // Base64 string
  date: string;
  cost?: number;
}

export interface Car {
  id: string;
  type: string;
  code: string;
  department: string;
  faults: Fault[];
  createdAt: string;
}

export type ViewState = 'LOGIN' | 'DASHBOARD' | 'ADD_CAR' | 'CAR_DETAILS';
export type UserRole = 'DRIVER' | 'MANAGER';
