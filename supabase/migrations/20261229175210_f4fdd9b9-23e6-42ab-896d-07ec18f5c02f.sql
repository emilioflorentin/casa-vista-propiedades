-- 1. tenant_access: remove public read
DROP POLICY IF EXISTS "Anyone can validate access codes" ON public.tenant_access;

CREATE POLICY "Multiservicios can view tenants with incidents"
ON public.tenant_access FOR SELECT TO authenticated
USING (
  auth.email() = 'multiservicios@nazarihomes.com'
  AND EXISTS (SELECT 1 FROM public.incidents i WHERE i.tenant_access_id = tenant_access.id)
);

-- incidents are created only through create_incident(access_code, ...)
DROP POLICY IF EXISTS "Anyone can create incidents with valid access code" ON public.incidents;

-- 2. short links: no direct table access, only through functions
DROP POLICY IF EXISTS "Anyone can increment click count" ON public.short_links;
DROP POLICY IF EXISTS "Anyone can create short links" ON public.short_links;
DROP POLICY IF EXISTS "Short links are publicly readable" ON public.short_links;

CREATE OR REPLACE FUNCTION public.resolve_short_link(p_code text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_url text;
BEGIN
  UPDATE public.short_links
  SET click_count = click_count + 1
  WHERE code = upper(p_code)
  RETURNING target_url INTO v_url;
  RETURN v_url;
END;
$$;
GRANT EXECUTE ON FUNCTION public.resolve_short_link(text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_or_create_short_link(p_target_url text, p_property_id uuid DEFAULT NULL::uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_code text;
  v_existing_code text;
  v_attempts integer := 0;
BEGIN
  IF p_target_url IS NULL
     OR length(p_target_url) > 500
     OR p_target_url !~ '^https://(www\.)?(nazarihomes\.com|piso-go\.com)/[A-Za-z0-9/_\-]*$' THEN
    RAISE EXCEPTION 'URL de destino no permitida';
  END IF;

  SELECT code INTO v_existing_code
  FROM public.short_links
  WHERE target_url = p_target_url
  LIMIT 1;

  IF v_existing_code IS NOT NULL THEN
    RETURN v_existing_code;
  END IF;

  LOOP
    v_code := upper(substring(md5(random()::text || clock_timestamp()::text) from 1 for 6));
    BEGIN
      INSERT INTO public.short_links (code, target_url, property_id)
      VALUES (v_code, p_target_url, p_property_id);
      RETURN v_code;
    EXCEPTION WHEN unique_violation THEN
      v_attempts := v_attempts + 1;
      IF v_attempts > 10 THEN
        RAISE EXCEPTION 'Could not generate unique code';
      END IF;
    END;
  END LOOP;
END;
$function$;

-- 3. property images: each user only manages files in their own folder
DROP POLICY IF EXISTS "Users can upload property images" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their property images" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their property images" ON storage.objects;

CREATE POLICY "Users can upload property images"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'property-images'
  AND (
    (storage.foldername(name))[1] = auth.uid()::text
    OR ((storage.foldername(name))[1] = 'roomie' AND (storage.foldername(name))[2] = auth.uid()::text)
  )
);

CREATE POLICY "Users can update their property images"
ON storage.objects FOR UPDATE TO authenticated
USING (
  bucket_id = 'property-images'
  AND (
    (storage.foldername(name))[1] = auth.uid()::text
    OR ((storage.foldername(name))[1] = 'roomie' AND (storage.foldername(name))[2] = auth.uid()::text)
  )
)
WITH CHECK (
  bucket_id = 'property-images'
  AND (
    (storage.foldername(name))[1] = auth.uid()::text
    OR ((storage.foldername(name))[1] = 'roomie' AND (storage.foldername(name))[2] = auth.uid()::text)
  )
);

CREATE POLICY "Users can delete their property images"
ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'property-images'
  AND (
    (storage.foldername(name))[1] = auth.uid()::text
    OR ((storage.foldername(name))[1] = 'roomie' AND (storage.foldername(name))[2] = auth.uid()::text)
  )
);

-- 4. full contact lookup only for advertisers, oneself or staff
CREATE OR REPLACE FUNCTION public.get_complete_profile_info(profile_user_id uuid)
RETURNS TABLE(id uuid, full_name text, user_type text, company_name text, phone text, email text, avatar_url text)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT p.id, p.full_name, p.user_type, p.company_name, p.phone, p.email, p.avatar_url
  FROM public.profiles p
  WHERE p.id = profile_user_id
    AND (
      EXISTS (SELECT 1 FROM public.properties pr WHERE pr.user_id = p.id)
      OR p.id = auth.uid()
      OR auth.email() = 'multiservicios@nazarihomes.com'
      OR public.has_role(auth.uid(), 'superadmin')
    );
$function$;