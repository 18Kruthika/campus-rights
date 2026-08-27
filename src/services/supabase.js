import { createClient } from '@supabase/supabase-js';

// Read Supabase environment configuration if available in Vite
const supabaseUrl = import.meta.env?.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env?.VITE_SUPABASE_ANON_KEY || '';

// Initialize client if credentials exist, otherwise provide safe fallback
export const supabase = (supabaseUrl && supabaseAnonKey)
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

/**
 * Authenticate via Supabase or fallback to verified registered accounts
 */
export const authenticateWithSupabase = async (email, password) => {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data?.user || null;
  } catch (err) {
    console.warn("Supabase auth fallback active:", err.message);
    return null;
  }
};
