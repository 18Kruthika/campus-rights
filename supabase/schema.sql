-- ==============================================================================
-- SMART CAMPUS AI: CAMPUS DAMAGE DETECTION & GRIEVANCE MANAGEMENT SYSTEM
-- SUPABASE POSTGRESQL DATABASE SCHEMA & SECURITY POLICIES
-- ==============================================================================

-- 1. Enable Required Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ------------------------------------------------------------------------------
-- 2. PROFILES TABLE (Linked to Supabase Auth auth.users)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    usn TEXT,
    role TEXT NOT NULL DEFAULT 'STUDENT' CHECK (role IN ('STUDENT', 'ADMIN', 'OMBUDS', 'FACULTY')),
    department TEXT NOT NULL DEFAULT 'Campus Infrastructure & Academic Affairs',
    avatar_url TEXT,
    phone TEXT,
    verified BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 3. GRIEVANCES TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.grievances (
    id TEXT PRIMARY KEY DEFAULT ('GR-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD(FLOOR(RANDOM() * 10000)::TEXT, 4, '0')),
    student_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    student_name TEXT NOT NULL,
    student_email TEXT NOT NULL,
    student_usn TEXT,
    category TEXT NOT NULL CHECK (category IN (
        'Classroom',
        'Hostel / Student Housing',
        'Campus Infrastructure',
        'Electricity',
        'Water',
        'Cleanliness',
        'Parking',
        'Other'
    )),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    location TEXT NOT NULL,
    priority TEXT NOT NULL DEFAULT 'Medium' CHECK (priority IN ('Low', 'Medium', 'High', 'Urgent')),
    status TEXT NOT NULL DEFAULT 'Submitted' CHECK (status IN (
        'Submitted',
        'Under Review',
        'In Progress',
        'Resolved',
        'Rejected'
    )),
    image_url TEXT,
    is_anonymous BOOLEAN DEFAULT FALSE,
    assigned_officer TEXT DEFAULT 'Campus Facilities Triage',
    timeline JSONB DEFAULT '[]'::JSONB,
    attachments JSONB DEFAULT '[]'::JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Complaints table for backward compatibility
CREATE TABLE IF NOT EXISTS public.complaints (
    id TEXT PRIMARY KEY DEFAULT ('CR-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD(FLOOR(RANDOM() * 10000)::TEXT, 4, '0')),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    priority TEXT NOT NULL DEFAULT 'Medium',
    status TEXT NOT NULL DEFAULT 'Submitted',
    location TEXT,
    image_url TEXT,
    is_anonymous BOOLEAN DEFAULT FALSE,
    student_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    student_name TEXT,
    student_email TEXT,
    student_usn TEXT,
    department TEXT DEFAULT 'Campus Infrastructure',
    assigned_officer TEXT,
    timeline JSONB DEFAULT '[]'::JSONB,
    attachments JSONB DEFAULT '[]'::JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 4. AI DAMAGE PREDICTIONS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.damage_predictions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    grievance_id TEXT REFERENCES public.grievances(id) ON DELETE CASCADE,
    predicted_category TEXT NOT NULL CHECK (predicted_category IN (
        'Pothole',
        'Wall crack',
        'Broken furniture',
        'Garbage/waste',
        'Water leakage',
        'Electrical damage',
        'Other campus infrastructure damage'
    )),
    confidence_score NUMERIC(5, 2) NOT NULL,
    severity_assessment TEXT DEFAULT 'Medium' CHECK (severity_assessment IN ('Low', 'Medium', 'High', 'Urgent')),
    raw_predictions JSONB DEFAULT '{}'::JSONB,
    image_url TEXT,
    detected_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 5. GRIEVANCE STATUS HISTORY & AUDIT LOGS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.status_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    grievance_id TEXT NOT NULL,
    old_status TEXT,
    new_status TEXT NOT NULL,
    note TEXT,
    changed_by TEXT NOT NULL,
    actor_role TEXT NOT NULL DEFAULT 'ADMIN',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 6. NOTIFICATIONS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT DEFAULT 'info' CHECK (type IN ('status', 'hearing', 'message', 'alert', 'info', 'success')),
    read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 7. ROW LEVEL SECURITY (RLS) POLICIES
-- ------------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grievances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.damage_predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
CREATE POLICY "Public profiles are viewable by everyone" 
ON public.profiles FOR SELECT 
USING (true);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" 
ON public.profiles FOR UPDATE 
USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile" 
ON public.profiles FOR INSERT 
WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Students view own grievances; Admins view all" ON public.grievances;
CREATE POLICY "Students view own grievances; Admins view all" 
ON public.grievances FOR SELECT 
USING (
    student_id = auth.uid() 
    OR is_anonymous = true 
    OR EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE id = auth.uid() AND role IN ('ADMIN', 'OMBUDS')
    )
);

DROP POLICY IF EXISTS "Students can insert grievances" ON public.grievances;
CREATE POLICY "Students can insert grievances" 
ON public.grievances FOR INSERT 
WITH CHECK (auth.uid() = student_id OR is_anonymous = true);

DROP POLICY IF EXISTS "Admins can update grievances" ON public.grievances;
CREATE POLICY "Admins can update grievances" 
ON public.grievances FOR UPDATE 
USING (
    EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE id = auth.uid() AND role IN ('ADMIN', 'OMBUDS')
    )
);

DROP POLICY IF EXISTS "View damage predictions" ON public.damage_predictions;
CREATE POLICY "View damage predictions" 
ON public.damage_predictions FOR SELECT 
USING (true);

DROP POLICY IF EXISTS "Insert damage predictions" ON public.damage_predictions;
CREATE POLICY "Insert damage predictions" 
ON public.damage_predictions FOR INSERT 
WITH CHECK (true);

DROP POLICY IF EXISTS "View status history" ON public.status_history;
CREATE POLICY "View status history" 
ON public.status_history FOR SELECT 
USING (true);

DROP POLICY IF EXISTS "Admins insert status history" ON public.status_history;
CREATE POLICY "Admins insert status history" 
ON public.status_history FOR INSERT 
WITH CHECK (true);

DROP POLICY IF EXISTS "Users view own notifications" ON public.notifications;
CREATE POLICY "Users view own notifications" 
ON public.notifications FOR SELECT 
USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Users update own notifications" ON public.notifications;
CREATE POLICY "Users update own notifications" 
ON public.notifications FOR UPDATE 
USING (user_id = auth.uid());

-- ------------------------------------------------------------------------------
-- 8. STORAGE BUCKET SETUP (grievance-images)
-- ------------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public) 
VALUES ('grievance-images', 'grievance-images', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Grievance Images are publicly accessible" ON storage.objects;
CREATE POLICY "Grievance Images are publicly accessible" 
ON storage.objects FOR SELECT 
USING (bucket_id = 'grievance-images');

DROP POLICY IF EXISTS "Anyone can upload grievance images" ON storage.objects;
CREATE POLICY "Anyone can upload grievance images" 
ON storage.objects FOR INSERT 
WITH CHECK (bucket_id = 'grievance-images');

-- ------------------------------------------------------------------------------
-- 9. REALTIME SUBSCRIPTIONS
-- ------------------------------------------------------------------------------
ALTER PUBLICATION supabase_realtime ADD TABLE public.grievances;
ALTER PUBLICATION supabase_realtime ADD TABLE public.damage_predictions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;

-- ------------------------------------------------------------------------------
-- 10. INDEXES FOR HIGH-PERFORMANCE QUERYING
-- ------------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_grievances_student_id ON public.grievances(student_id);
CREATE INDEX IF NOT EXISTS idx_grievances_status ON public.grievances(status);
CREATE INDEX IF NOT EXISTS idx_grievances_category ON public.grievances(category);
CREATE INDEX IF NOT EXISTS idx_grievances_priority ON public.grievances(priority);
CREATE INDEX IF NOT EXISTS idx_grievances_created_at ON public.grievances(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_damage_predictions_grievance_id ON public.damage_predictions(grievance_id);
CREATE INDEX IF NOT EXISTS idx_status_history_grievance_id ON public.status_history(grievance_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications(user_id);
