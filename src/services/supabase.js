import { createClient } from '@supabase/supabase-js';

// Read Supabase configuration from environment variables
const supabaseUrl = import.meta.env?.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env?.VITE_SUPABASE_ANON_KEY || '';

// Verify if valid URL format is provided
const isValidUrl = (url) => {
  try {
    return Boolean(new URL(url));
  } catch {
    return false;
  }
};

export const isSupabaseConfigured = () => {
  return Boolean(
    supabaseUrl && 
    supabaseAnonKey && 
    isValidUrl(supabaseUrl) && 
    !supabaseUrl.includes('your-project-id') &&
    !supabaseUrl.includes('your-actual-project-id') &&
    !supabaseAnonKey.includes('your-anon-key')
  );
};

// Initialize Supabase Client if valid credentials exist
export const supabase = isSupabaseConfigured()
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      }
    })
  : null;

/**
 * Sign in with Email and Password via Supabase Auth
 */
export const authenticateWithSupabase = async (email, password) => {
  if (!supabase) return null;
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) {
    console.warn("Supabase signIn error:", error.message);
    throw error;
  }
  return data?.user || null;
};

/**
 * Sign up a new user with Supabase Auth and initialize profile
 */
export const signUpWithSupabase = async (userData) => {
  if (!supabase) return null;
  const { data, error } = await supabase.auth.signUp({
    email: userData.email,
    password: userData.password,
    options: {
      data: {
        full_name: userData.fullName || userData.name,
        usn: userData.usn,
        role: userData.role || 'STUDENT',
        department: userData.department || 'Campus Infrastructure & Academic Affairs',
      }
    }
  });

  if (error) {
    console.warn("Supabase signUp error:", error.message);
    throw error;
  }

  if (data?.user) {
    try {
      // Upsert profile in public.profiles table
      await supabase.from('profiles').upsert([{
        id: data.user.id,
        full_name: userData.fullName || userData.name,
        email: userData.email,
        usn: userData.usn || null,
        role: (userData.role || 'STUDENT').toUpperCase(),
        department: userData.department || 'Campus Infrastructure & Academic Affairs',
        updated_at: new Date().toISOString()
      }]);
    } catch (profileErr) {
      console.warn("Notice: public.profiles table will populate once schema.sql is executed:", profileErr.message);
    }
  }

  return data?.user || null;
};

/**
 * Sign out from Supabase Auth
 */
export const signOutFromSupabase = async () => {
  if (!supabase) return;
  try {
    await supabase.auth.signOut();
  } catch (err) {
    console.warn("Supabase signOut error:", err.message);
  }
};

/**
 * Send password reset email via Supabase Auth
 */
export const resetPasswordWithSupabase = async (email) => {
  if (!supabase) return { success: false, message: 'Supabase offline fallback' };
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    });
    if (error) throw error;
    return { success: true };
  } catch (err) {
    console.warn("Supabase resetPassword error:", err.message);
    return { success: false, message: err.message };
  }
};

/**
 * Fetch user profile from public.profiles
 */
export const fetchProfileFromSupabase = async (userId) => {
  if (!supabase || !userId) return null;
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    if (error) throw error;
    return data;
  } catch (err) {
    return null;
  }
};

/**
 * Upload image to Supabase Storage bucket 'grievance-images'
 */
export const uploadGrievanceImageToSupabase = async (file) => {
  if (!supabase || !file) return null;
  try {
    const fileExt = file.name ? file.name.split('.').pop() : 'jpg';
    const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
    const filePath = `damages/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('grievance-images')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (uploadError) throw uploadError;

    const { data } = supabase.storage
      .from('grievance-images')
      .getPublicUrl(filePath);

    return data?.publicUrl || null;
  } catch (err) {
    console.warn("Supabase Storage upload note (bucket grievance-images):", err.message);
    return null;
  }
};

/**
 * Fetch all grievances from Supabase
 */
export const fetchGrievancesFromSupabase = async () => {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('grievances')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      const { data: altData, error: altError } = await supabase
        .from('complaints')
        .select('*')
        .order('created_at', { ascending: false });
      if (altError) return null;
      return altData || [];
    }
    return data || [];
  } catch (err) {
    return null;
  }
};

/**
 * Insert a new grievance into Supabase
 */
export const insertGrievanceToSupabase = async (grievance) => {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('grievances')
      .insert([grievance])
      .select()
      .single();
    if (error) {
      const { data: altData, error: altError } = await supabase
        .from('complaints')
        .insert([grievance])
        .select()
        .single();
      if (altError) return null;
      return altData;
    }
    return data;
  } catch (err) {
    return null;
  }
};

/**
 * Insert AI damage prediction record into Supabase
 */
export const insertDamagePredictionToSupabase = async (prediction) => {
  if (!supabase || !prediction) return null;
  try {
    const { data, error } = await supabase
      .from('damage_predictions')
      .insert([{
        grievance_id: prediction.grievanceId,
        predicted_category: prediction.predictedCategory,
        confidence_score: prediction.confidence,
        severity_assessment: prediction.severity,
        raw_predictions: prediction.rawProbabilities || {},
        image_url: prediction.imageUrl || null
      }])
      .select()
      .single();
    if (error) return null;
    return data;
  } catch (err) {
    return null;
  }
};

/**
 * Update grievance status and record audit in status_history
 */
export const updateGrievanceStatusInSupabase = async (grievanceId, newStatus, note, changedBy, actorRole) => {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('grievances')
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq('id', grievanceId)
      .select()
      .single();
    
    if (error) {
      await supabase
        .from('complaints')
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq('id', grievanceId);
    }

    await supabase.from('status_history').insert([{
      grievance_id: grievanceId,
      old_status: data?.status || null,
      new_status: newStatus,
      note: note || '',
      changed_by: changedBy || 'Administrator',
      actor_role: actorRole || 'ADMIN'
    }]);

    return data;
  } catch (err) {
    return null;
  }
};

/**
 * Realtime subscription for grievances table
 */
export const subscribeToGrievances = (callback) => {
  if (!supabase) return () => {};

  try {
    const channel = supabase
      .channel('grievances-realtime-sub')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'grievances' }, (payload) => {
        if (typeof callback === 'function') {
          callback(payload);
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  } catch (e) {
    return () => {};
  }
};
