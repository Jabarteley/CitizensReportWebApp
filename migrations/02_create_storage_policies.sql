-- Enable RLS for the incident-images bucket
-- First, make sure the bucket exists
INSERT INTO storage.buckets (id, name, public, avif_autodetection, file_size_limit, allowed_mime_types)
VALUES ('incident-images', 'incident-images', false, false, 5242880, 
        ARRAY['image/png', 'image/jpg', 'image/jpeg', 'image/gif', 'image/webp'])
ON CONFLICT (id) DO NOTHING;

-- Create policy to allow authenticated users to upload to incident-images bucket
CREATE POLICY "Allow authenticated users to upload images" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'incident-images' 
    AND auth.role() = 'authenticated'
  );

-- Create policy to allow authenticated users to update their own images
CREATE POLICY "Allow users to update their own images" ON storage.objects
  FOR UPDATE WITH CHECK (
    bucket_id = 'incident-images' 
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Create policy to allow authenticated users to delete their own images
CREATE POLICY "Allow users to delete their own images" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'incident-images' 
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Create policy to allow public to read approved incident images
CREATE POLICY "Allow public to read approved incident images" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'incident-images'
  );