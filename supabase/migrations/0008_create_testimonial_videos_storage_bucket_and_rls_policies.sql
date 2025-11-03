-- Create storage bucket for testimonial videos
INSERT INTO storage.buckets (id, name, public)
VALUES ('testimonial-videos', 'testimonial-videos', TRUE)
ON CONFLICT (id) DO NOTHING;

-- Policy 1: Allow authenticated users to upload videos
CREATE POLICY "Allow authenticated users to upload testimonial videos"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'testimonial-videos' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Policy 2: Allow public read access to all videos in the bucket
CREATE POLICY "Allow public read access to testimonial videos"
ON storage.objects FOR SELECT USING (bucket_id = 'testimonial-videos');

-- Policy 3: Allow authenticated users to delete their own videos (optional, but good practice)
CREATE POLICY "Allow authenticated users to delete their own testimonial videos"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'testimonial-videos' AND auth.uid()::text = (storage.foldername(name))[1]);