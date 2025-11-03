CREATE POLICY "Admins can delete any testimonial" ON public.testimonials 
FOR DELETE TO authenticated USING (
  EXISTS (
    SELECT 1 
    FROM profiles 
    WHERE profiles.id = auth.uid() AND profiles.role = 'admin'::text
  )
);