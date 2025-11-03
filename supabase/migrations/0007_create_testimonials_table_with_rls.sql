-- Create testimonials table
CREATE TABLE public.testimonials (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  title TEXT,
  quote TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  video_url TEXT,
  is_approved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS (REQUIRED for security)
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;

-- Policy 1: Authenticated users can insert a new testimonial (they can only insert their own data, but we don't enforce user_id check here as it's set by the backend/API, but we restrict TO authenticated)
CREATE POLICY "Authenticated users can submit testimonials" ON public.testimonials 
FOR INSERT TO authenticated WITH CHECK (true);

-- Policy 2: Public read access for approved testimonials
CREATE POLICY "Public read access for approved testimonials" ON public.testimonials 
FOR SELECT USING (is_approved = TRUE);

-- Policy 3: Users can view their own unapproved testimonials
CREATE POLICY "Users can view their own unapproved testimonials" ON public.testimonials 
FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- Policy 4: Admins/Owners can update/delete (We will rely on admin access for management, but for now, only allow authenticated users to update their own unapproved submissions)
CREATE POLICY "Users can update their own unapproved testimonials" ON public.testimonials 
FOR UPDATE TO authenticated USING (auth.uid() = user_id AND is_approved = FALSE);

CREATE POLICY "Users cannot delete testimonials" ON public.testimonials 
FOR DELETE TO authenticated USING (false); -- Prevent users from deleting, only admins should manage this.