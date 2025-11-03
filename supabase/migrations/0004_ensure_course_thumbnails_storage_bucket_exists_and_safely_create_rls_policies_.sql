-- 1. Create the storage bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('course-thumbnails', 'course-thumbnails', true)
ON CONFLICT (id) DO NOTHING;

-- 2. Drop existing policies to ensure idempotency
DROP POLICY IF EXISTS "Allow authenticated uploads to course-thumbnails" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated updates to course-thumbnails" ON storage.objects;
DROP POLICY IF EXISTS "Allow public read access to course-thumbnails" ON storage.objects;

-- 3. Policy 1: Allow authenticated users to upload/insert files
CREATE POLICY "Allow authenticated uploads to course-thumbnails"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'course-thumbnails' AND auth.role() = 'authenticated');

-- 4. Policy 2: Allow authenticated users to update/overwrite files
CREATE POLICY "Allow authenticated updates to course-thumbnails"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'course-thumbnails' AND auth.role() = 'authenticated');

-- 5. Policy 3: Allow public read access (since the thumbnail URL is public)
CREATE POLICY "Allow public read access to course-thumbnails"
ON storage.objects FOR SELECT
USING (bucket_id = 'course-thumbnails');