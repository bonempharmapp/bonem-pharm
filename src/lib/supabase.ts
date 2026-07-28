import { createClient } from '@supabase/supabase-js';
import { Product, Category, Order, UserProfile, Prescription } from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

export const isSupabaseConfigured = (): boolean => {
  return Boolean(
    import.meta.env.VITE_SUPABASE_URL && 
    import.meta.env.VITE_SUPABASE_ANON_KEY &&
    !import.meta.env.VITE_SUPABASE_URL.includes('your-supabase-project')
  );
};

// Supabase DB operations with robust error handling and fallback
export async function fetchCategoriesFromDB(): Promise<Category[] | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('name');
    if (error) {
      console.warn('Supabase categories fetch notice:', error.message);
      return null;
    }
    return data as Category[];
  } catch (e) {
    console.warn('Supabase connection notice:', e);
    return null;
  }
}

export async function fetchProductsFromDB(categoryId?: string, search?: string): Promise<Product[] | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    let query = supabase.from('products').select('*');
    if (categoryId) {
      query = query.eq('category_id', categoryId);
    }
    if (search) {
      query = query.or(`name.ilike.%${search}%,generic_name.ilike.%${search}%,active_ingredients.ilike.%${search}%`);
    }
    const { data, error } = await query.order('name');
    if (error) {
      console.warn('Supabase products fetch notice:', error.message);
      return null;
    }
    return data as Product[];
  } catch (e) {
    console.warn('Supabase products connection error:', e);
    return null;
  }
}

export async function upsertUserProfileInDB(profile: UserProfile): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  try {
    const { error } = await supabase
      .from('users')
      .upsert({
        telegram_id: profile.telegram_id,
        first_name: profile.first_name,
        last_name: profile.last_name,
        username: profile.username,
        photo_url: profile.photo_url,
        language_code: profile.language_code,
        is_premium: profile.is_premium,
        phone_number: profile.phone_number,
        delivery_address: profile.delivery_address,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'telegram_id' });
      
    if (error) {
      console.warn('Supabase profile sync error:', error.message);
      return false;
    }
    return true;
  } catch (e) {
    console.warn('Supabase profile exception:', e);
    return false;
  }
}

export async function createOrderInDB(order: Omit<Order, 'id' | 'created_at'>): Promise<Order | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const newOrder = {
      ...order,
      id: `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      created_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('orders')
      .insert([newOrder])
      .select()
      .single();

    if (error) {
      console.warn('Supabase order creation error:', error.message);
      return null;
    }
    return data as Order;
  } catch (e) {
    console.warn('Supabase order creation exception:', e);
    return null;
  }
}

export async function fetchUserOrdersFromDB(telegramId: number): Promise<Order[] | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('user_id', telegramId)
      .order('created_at', { ascending: false });

    if (error) {
      console.warn('Supabase orders fetch error:', error.message);
      return null;
    }
    return data as Order[];
  } catch (e) {
    console.warn('Supabase user orders exception:', e);
    return null;
  }
}

export async function uploadPrescriptionToDB(prescription: Omit<Prescription, 'id' | 'created_at'>): Promise<Prescription | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const record = {
      ...prescription,
      id: `RX-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      created_at: new Date().toISOString(),
    };
    const { data, error } = await supabase
      .from('prescriptions')
      .insert([record])
      .select()
      .single();

    if (error) {
      console.warn('Supabase prescription error:', error.message);
      return null;
    }
    return data as Prescription;
  } catch (e) {
    console.warn('Supabase prescription exception:', e);
    return null;
  }
}
