export interface Appointment {
  id: string;
  patient_name: string;
  patient_email: string;
  patient_phone?: string;
  appointment_date: string;
  time_slot: string;
  service_type: string;
  dentist_name: string;
  status: "pending" | "approved" | "completed" | "cancelled";
  notes?: string;
  created_at?: string;
}

export interface Treatment {
  id: string;
  patient_email: string;
  treatment_name: string;
  dentist_name: string;
  date: string;
  cost: number;
  notes?: string;
  created_at?: string;
}

export interface Review {
  id: string;
  patient_name: string;
  rating: number;
  comment: string;
  date: string;
  created_at?: string;
}

export interface Dentist {
  name: string;
  role: string;
  rating: number;
  imageUrl: string;
  bio: string;
  specialties: string[];
}

export interface Service {
  name: string;
  duration: string;
  priceRange: string;
  description: string;
  features: string[];
}
