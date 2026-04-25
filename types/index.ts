export interface Customer {
  phone_number: string
  first_name: string
  last_name: string
  gender: 'male' | 'female' | 'other'
}

export interface Service {
  id: number
  name: string
  description: string
  working_hour_start: string
  working_hour_end: string
  duration_minutes: number
  price: number
}

export interface Reservation {
  id: number
  customer_phone: string
  service_id: number
  reservation_date: string
  reservation_time: string
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'no_show'
  service?: Service
  customer?: Customer
}

export interface Event {
  id: number
  name: string
  event_date: string
  event_time: string
  involved_services_count: number
  description: string
}

export interface TimeSlot {
  start_time: string
  end_time: string
}

export interface AvailableSlots {
  service_id: number
  service_name: string
  date: string
  working_hour_start: string
  working_hour_end: string
  duration_minutes: number
  available_slots: TimeSlot[]
  booked_times: string[]
}

export interface AuthTokens {
  access_token: string
  refresh_token: string
  token_type: string
  role: string
}

export interface EventRegistration {
  id: number
  event_id: number
  customer_phone: string
  registered_at: string
}
export interface CafeInfo {
    id:               number;
    name:             string;
    phone:            string;
    address:          string;
    latitude:         number;
    longitude:        number;
    logo_url:         string;
    instagram:        string;
    telegram:         string;
    whatsapp:         string;
    support_telegram: string;
    support_phone:    string;
    about:            string;
    updated_at:       Date;
}
