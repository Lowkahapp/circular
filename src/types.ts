/**
 * Ozooba Database Structure Types (Supabase Preparation)
 */

export type UserRole = 'buyer' | 'chef';

export interface Profile {
  id: string;
  full_name: string;
  phone_number: string;
  role: UserRole;
  avatar_url?: string;
  ozooba_points?: number; // Loyalty points awarded for completed orders
  active_discount?: number; // Active discount in INR from redeemed loyalty points
  is_club_member?: boolean; // Enrollment status for Ozooba Club Pass
  club_joined_date?: string;
}

export interface Kitchen {
  id: string;
  chef_id: string;
  kitchen_name: string;
  bio: string;
  fssai_number: string; // FSSAI Registration number
  metro: 'Bengaluru' | 'Mumbai' | 'Delhi NCR' | 'Chennai' | 'Kolkata' | 'Hyderabad' | 'Pune';
  geo_location: {
    lat: number;
    lng: number;
    address: string;
    distance_km?: number; // Calculated field for geofencing UI
  };
  is_active: boolean;
  rating?: number;
  reviews_count?: number;

  // FSSAI Compliance fields
  fssai_status?: 'pending' | 'verified' | 'rejected';
  fssai_checklist?: {
    potable_water: boolean;
    personal_hygiene: boolean;
    clean_utensils: boolean;
    pest_control: boolean;
    separate_storage: boolean;
    food_grade_packaging: boolean;
  };
}

export type DietaryTag = 'Pure Veg' | 'Eggitarian' | 'Non-Veg' | 'Jain (No Root Veg)' | 'Satvik';

export interface Meal {
  id: string;
  kitchen_id: string;
  title: string;
  description: string;
  cuisine_type: string; // e.g. "Authentic Chettinad", "Home-style Bengali", "Gujarati Home-cooked"
  dietary_tag: DietaryTag;
  price_in_inr: number;
  image_url: string;
  nutritional_data?: {
    calories: number;
    protein_g: number;
    fiber_g: number;
  };
}

export interface Batch {
  id: string;
  meal_id: string;
  delivery_date: string; // YYYY-MM-DD
  meal_time: 'Lunch' | 'Dinner';
  max_servings: number;
  servings_booked: number;
  status: 'open' | 'sold-out' | 'closed';
}

export type OrderStatus = 'Pending Payment' | 'Confirmed' | 'Preparing' | 'Ready for Pickup' | 'Dispatched' | 'pending' | 'preparing' | 'driver_en_route' | 'delivered';

export interface Order {
  id: string;
  buyer_id: string;
  batch_id: string;
  quantity: number;
  total_price: number;
  order_status: OrderStatus;
  created_at: string;
  delivery_slot?: string;
  metadata?: {
    delivery_slot?: string;
    [key: string]: any;
  };
  rating?: number;
  feedback?: string;
  feedback_date?: string;
  prepared_photo_url?: string;
  // Interactive cooking hygiene tracker metrics
  hygiene_checked_tasks?: string[]; // e.g. ['Hand Wash', 'Ingredients Rinsed', 'Utensils Cleaned']
  cooked_temperature_f?: number; // monitored cooking temperature
  packed_at_time?: string; // countdown reference time
}

export interface FeastBundle {
  id: string;
  kitchen_id: string;
  title: string;
  description: string;
  meal_ids: string[]; // references of multiple meals in the bundle
  price_in_inr: number;
  discount_percentage: number;
  image_url: string;
  is_active: boolean;
}

// Extends types for convenient UI display
export interface ExtendedMealCard extends Meal {
  kitchen: Kitchen;
  activeBatch: Batch & {
    remaining_portions: number;
  };
}

export interface RecipeStory {
  id: string;
  chef_id: string;
  chef_name: string;
  chef_avatar_url?: string;
  kitchen_name: string;
  caption: string;
  video_url: string; // vertical, looping video or simulated live processing URL
  meal_title?: string; // tagged dish
  meal_id?: string;
  created_at: string;
  duration_sec: number; 
}

export interface OzoobaNotification {
  id: string;
  type: 'new_batch' | 'order_update' | 'compliment' | 'general';
  title: string;
  message: string;
  is_read: boolean;
  timestamp: string;
  target_view?: 'buyer' | 'chef';
}

export interface DiscussionComment {
  id: string;
  meal_id: string;
  author_id: string;
  author_name: string;
  author_avatar?: string;
  author_role: 'buyer' | 'chef';
  text: string;
  created_at: string;
  likes: number;
}


