CREATE OR REPLACE FUNCTION public.list_professionals(p_trade text DEFAULT NULL)
 RETURNS TABLE(user_id uuid, business_name text, trade text, work_location text, travel_radius_km integer, keywords text[], logo_url text, phone text, email text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT d.user_id, d.business_name, d.trade, d.work_location, d.travel_radius_km, d.keywords, d.logo_url, d.phone, d.email FROM (
    SELECT pp.user_id,
           COALESCE(NULLIF(pp.business_name, ''), pr.company_name, pr.full_name, '') AS business_name,
           pp.trade, pp.work_location, pp.travel_radius_km, pp.keywords,
           pr.avatar_url AS logo_url, pr.phone, pr.email, pp.created_at
    FROM public.professional_profiles pp
    JOIN public.profiles pr ON pr.id = pp.user_id
    JOIN auth.users u ON u.id = pp.user_id
    WHERE u.email_confirmed_at IS NOT NULL
    UNION ALL
    SELECT c.id, c.company_name, 'inmobiliario'::text,
           COALESCE(r.work_location, ''), r.travel_radius_km, COALESCE(r.keywords, '{}'::text[]),
           pr.avatar_url, c.phone, c.email, c.created_at
    FROM public.companies c
    LEFT JOIN public.company_requests r ON r.id = c.request_id
    LEFT JOIN public.profiles pr ON pr.id = c.owner_user_id
    WHERE c.status = 'active'
  ) AS d
  WHERE p_trade IS NULL OR d.trade = p_trade
  ORDER BY d.created_at DESC
  LIMIT 500;
$function$;