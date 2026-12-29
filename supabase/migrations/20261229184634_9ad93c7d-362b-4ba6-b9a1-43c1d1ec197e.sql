CREATE OR REPLACE FUNCTION public.list_professionals(p_trade text DEFAULT NULL)
 RETURNS TABLE(user_id uuid, business_name text, trade text, work_location text, travel_radius_km integer, keywords text[], logo_url text, phone text, email text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT pp.user_id,
         COALESCE(NULLIF(pp.business_name, ''), pr.company_name, pr.full_name, ''),
         pp.trade, pp.work_location, pp.travel_radius_km, pp.keywords,
         pr.avatar_url, pr.phone, pr.email
  FROM public.professional_profiles pp
  JOIN public.profiles pr ON pr.id = pp.user_id
  JOIN auth.users u ON u.id = pp.user_id
  WHERE u.email_confirmed_at IS NOT NULL
    AND (p_trade IS NULL OR pp.trade = p_trade)
  ORDER BY pp.created_at DESC
  LIMIT 500;
$function$;

REVOKE ALL ON FUNCTION public.list_professionals(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.list_professionals(text) TO anon, authenticated, service_role;