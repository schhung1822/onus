export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  sortOrder: number;
  isActive: boolean;
  services: Service[];
}

export interface Service {
  id: string;
  categoryId: string;
  category?: ServiceCategory;
  name: string;
  slug: string;
  description?: string;
  durationMinutes: number;
  price: number;
  isActive: boolean;
}

export interface Branch {
  id: string;
  name: string;
  code: string;
  address: string;
  city?: string;
  mapUrl?: string;
  isActive: boolean;
}

export interface Trainer {
  id: string;
  branchId?: string;
  branch?: Branch;
  name: string;
  slug: string;
  avatarUrl?: string;
  bio?: string;
  specialties?: string; 
  experienceYears: number;
  pricePerSession: number;
  gender?: string;
  isActive: boolean;
  services?: Service[];
}

export interface Booking {
  id: string;
  userId?: string;
  branchId?: string;
  branch?: Branch;
  trainerId: string;
  trainer?: Trainer;
  serviceId: string;
  service?: Service;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  startTime: string;
  endTime: string;
  status: string; // PENDING, APPROVED, REJECTED, CANCELLED, COMPLETED
  customerMessage?: string;
  priceSnapshot: number;
  serviceNameSnapshot: string;
  serviceDurationSnapshot: number;
  createdAt: string;
}

export interface UserSession {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  role: string;
}

export interface TimeSlot {
  startTime: string; // ISO string
  endTime: string;   // ISO string
  status: "AVAILABLE" | "PENDING" | "BOOKED";
  bookingStatus?: string;
  maskedCustomerName?: string;
  maskedCustomerPhone?: string;
}
