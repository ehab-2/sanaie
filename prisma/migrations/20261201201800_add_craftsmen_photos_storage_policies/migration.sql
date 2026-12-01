CREATE POLICY "Craftsmen can upload photos to their own folder"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'craftsmen-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Craftsmen can delete photos from their own folder"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'craftsmen-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);
