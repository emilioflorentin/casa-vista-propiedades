-- company requests: only through the server-side form handler
DROP POLICY IF EXISTS "Anyone can submit a company request" ON public.company_requests;

-- listing events: only for listings that exist
DROP POLICY IF EXISTS "Anyone can log events" ON public.listing_events;
CREATE POLICY "Visitors can log events for existing listings"
ON public.listing_events FOR INSERT TO anon, authenticated
WITH CHECK (
  (visitor_hash IS NULL OR length(visitor_hash) <= 80)
  AND (
    (entity_type = 'property' AND EXISTS (SELECT 1 FROM public.properties p WHERE p.id = entity_id))
    OR (entity_type = 'roomie_listing' AND EXISTS (SELECT 1 FROM public.roomie_listings l WHERE l.id = entity_id))
  )
);

-- incidents: cleanup runs through cleanup_resolved_incidents(), no public delete
DROP POLICY IF EXISTS "System can delete resolved incidents" ON public.incidents;
REVOKE EXECUTE ON FUNCTION public.cleanup_resolved_incidents() FROM PUBLIC, anon, authenticated;

-- incident images: upload only into the folder derived from an active tenant code
CREATE OR REPLACE FUNCTION public.is_tenant_upload_folder(p_folder text)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.tenant_access ta
    WHERE ta.is_active
      AND encode(sha256(convert_to(ta.access_code::text, 'UTF8')), 'hex') = p_folder
  );
$$;
GRANT EXECUTE ON FUNCTION public.is_tenant_upload_folder(text) TO anon, authenticated;

DROP POLICY IF EXISTS "Anyone can upload incident images" ON storage.objects;
CREATE POLICY "Tenants can upload incident images"
ON storage.objects FOR INSERT TO anon, authenticated
WITH CHECK (
  bucket_id = 'incident-images'
  AND public.is_tenant_upload_folder((storage.foldername(name))[1])
);

-- no public file listing; public URLs keep working
DROP POLICY IF EXISTS "Property images are publicly accessible" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view incident images" ON storage.objects;
DROP POLICY IF EXISTS "Multiservicios can view cost receipts" ON storage.objects;
DROP POLICY IF EXISTS "Profile avatars are publicly accessible" ON storage.objects;

CREATE POLICY "Users can list their own property images"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'property-images'
  AND (
    (storage.foldername(name))[1] = auth.uid()::text
    OR ((storage.foldername(name))[1] = 'roomie' AND (storage.foldername(name))[2] = auth.uid()::text)
  )
);

CREATE POLICY "Users can list their own avatar"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'profile-avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Multiservicios can view cost receipts"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'cost-receipts' AND auth.email() = 'multiservicios@nazarihomes.com');