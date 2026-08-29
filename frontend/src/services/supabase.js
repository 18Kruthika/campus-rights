import { createClient } from '@supabase/supabase-js';

// Read Supabase environment configuration if available in Vite
const supabaseUrl = import.meta.env?.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env?.VITE_SUPABASE_ANON_KEY || '';

// Initialize client if credentials exist, otherwise provide safe fallback
export const supabase = (supabaseUrl && supabaseAnonKey)
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

/**
 * Check if Supabase client is properly configured and connected
 */
export const isSupabaseConfigured = () => !!supabase;

/**
 * Authenticate via Supabase Auth or fallback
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

/**
 * Sign up a new user with Supabase Auth and create a public profile
 */
export const signUpWithSupabase = async (userData) => {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.auth.signUp({
      email: userData.email,
      password: userData.password,
      options: {
        data: {
          full_name: userData.fullName || userData.name,
          usn: userData.usn,
          role: userData.role || 'STUDENT',
          department: userData.department || 'Academic Affairs',
        }
      }
    });
    if (error) throw error;
    return data?.user || null;
  } catch (err) {
    console.warn("Supabase signup fallback active:", err.message);
    return null;
  }
};

/**
 * Fetch all complaints from Supabase
 */
export const fetchComplaintsFromSupabase = async () => {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('complaints')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  } catch (err) {
    console.warn("Could not fetch complaints from Supabase:", err.message);
    return null;
  }
};

/**
 * Insert a new complaint into Supabase
 */
export const insertComplaintToSupabase = async (complaint) => {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('complaints')
      .insert([complaint])
      .select()
      .single();
    if (error) throw error;
    return data;
  } catch (err) {
    console.warn("Could not insert complaint to Supabase:", err.message);
    return null;
  }
};

/**
 * Update complaint status and log to status_history in Supabase
 */
export const updateComplaintStatusInSupabase = async (complaintId, newStatus, note, changedBy, actorRole) => {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('complaints')
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq('id', complaintId)
      .select()
      .single();
    
    if (error) throw error;

    // Insert into status_history audit log
    await supabase.from('status_history').insert([{
      complaint_id: complaintId,
      old_status: data?.status || null,
      new_status: newStatus,
      note: note || '',
      changed_by: changedBy || 'Administrator',
      actor_role: actorRole || 'ADMIN'
    }]);

    return data;
  } catch (err) {
    console.warn("Could not update complaint in Supabase:", err.message);
    return null;
  }
};

/**
 * Realtime subscription for complaints table
 */
export const subscribeToComplaints = (callback) => {
  if (!supabase) return () => {};

  const channel = supabase
    .channel('complaints-changes')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'complaints' }, (payload) => {
      if (typeof callback === 'function') {
        callback(payload);
      }
    })
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
};
