import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Supabase URL ve Anon Key tanımlanmamış!');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Types
export interface Property {
  id: string;
  title: string;
  description: string;
  location: string;
  city: string;
  price_per_night: number;
  cleaning_fee: number;
  bedrooms: number;
  bathrooms: number;
  max_guests: number;
  property_type: string;
  rating: number;
  review_count: number;
  is_featured: boolean;
  is_available: boolean;
  minimum_nights: number;
  created_at: string;
  updated_at: string;
}

export interface PropertyImage {
  id: string;
  property_id: string;
  image_url: string;
  is_primary: boolean;
  display_order: number;
  created_at: string;
}

export interface Amenity {
  id: string;
  property_id: string;
  name: string;
  icon: string;
  category: string;
  created_at: string;
}

export interface Review {
  id: string;
  property_id: string;
  user_name: string;
  user_avatar: string;
  rating: number;
  comment: string;
  created_at: string;
}

export interface Booking {
  id?: string;
  property_id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  check_in_date: string;
  check_out_date: string;
  adults: number;
  children: number;
  special_requests?: string;
  total_amount: number;
  status?: string;
}
