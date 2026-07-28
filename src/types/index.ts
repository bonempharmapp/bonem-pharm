export interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  language_code?: string;
  is_premium?: boolean;
  allows_write_to_pm?: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description?: string;
  product_count: number;
}

export interface Product {
  id: string;
  name: string;
  generic_name: string;
  category_id: string;
  category_name: string;
  price_uzs: number;
  price_usd: number;
  requires_prescription: boolean;
  image_url: string;
  description: string;
  dosage: string;
  active_ingredients: string;
  in_stock: boolean;
  stock_quantity: number;
  rating: number;
  review_count: number;
  manufacturer: string;
  country_of_origin: string;
  volume_or_pack: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface UserProfile {
  telegram_id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  language_code?: string;
  is_premium?: boolean;
  phone_number?: string;
  delivery_address?: string;
  created_at?: string;
}

export interface Order {
  id: string;
  user_id: number;
  user_name: string;
  user_phone: string;
  delivery_address: string;
  items: CartItem[];
  total_uzs: number;
  total_usd: number;
  status: 'pending' | 'confirmed' | 'processing' | 'delivering' | 'completed' | 'cancelled';
  requires_prescription: boolean;
  prescription_image_url?: string;
  payment_method: 'telegram_pay' | 'cash' | 'card';
  payment_status: 'paid' | 'unpaid';
  created_at: string;
  notes?: string;
}

export interface Prescription {
  id: string;
  user_id: number;
  image_url: string;
  doctor_name?: string;
  clinic_name?: string;
  detected_medicines?: string[];
  status: 'reviewing' | 'verified' | 'rejected';
  pharmacist_notes?: string;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai' | 'pharmacist';
  text: string;
  timestamp: string;
  imageUrl?: string;
  recommendedProducts?: Product[];
}
