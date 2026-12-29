CREATE TABLE public.professional_logo_changes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  logo_url text NOT NULL,
  storage_path text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX professional_logo_changes_user_idx ON public.professional_logo_changes (user_id, created_at DESC);

GRANT SELECT ON public.professional_logo_changes TO authenticated;
GRANT ALL ON public.professional_logo_changes TO service_role;

ALTER TABLE public.professional_logo_changes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Professionals read own logo history" ON public.professional_logo_changes
  FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.enforce_logo_change_limit()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_first uuid;
  v_recent integer;
BEGIN
  NEW.created_at := now();
  SELECT id INTO v_first FROM public.professional_logo_changes
    WHERE user_id = NEW.user_id ORDER BY created_at, id LIMIT 1;
  IF v_first IS NULL THEN
    RETURN NEW; -- la primera subida no cuenta como cambio
  END IF;
  SELECT count(*) INTO v_recent FROM public.professional_logo_changes
    WHERE user_id = NEW.user_id AND id <> v_first AND created_at > now() - interval '6 months';
  IF v_recent >= 2 THEN
    RAISE EXCEPTION 'LOGO_CHANGE_LIMIT: solo se puede cambiar el logo 2 veces cada 6 meses';
  END IF;
  RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION public.enforce_logo_change_limit() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER professional_logo_change_limit
  BEFORE INSERT ON public.professional_logo_changes
  FOR EACH ROW EXECUTE FUNCTION public.enforce_logo_change_limit();

CREATE OR REPLACE FUNCTION public.list_professionals(p_trade text DEFAULT NULL)
 RETURNS TABLE(user_id uuid, business_name text, trade text, work_location text, travel_radius_km integer, keywords text[], logo_url text, phone text, email text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT d.user_id, d.business_name, d.trade, d.work_location, d.travel_radius_km, d.keywords,
         (SELECT l.logo_url FROM public.professional_logo_changes l
           WHERE l.user_id = d.owner_id ORDER BY l.created_at DESC, l.id DESC LIMIT 1),
         d.phone, d.email
  FROM (
    SELECT pp.user_id, pp.user_id AS owner_id,
           COALESCE(NULLIF(pp.business_name, ''), pr.company_name, pr.full_name, '') AS business_name,
           pp.trade, pp.work_location, pp.travel_radius_km, pp.keywords,
           pr.phone, pr.email, pp.created_at
    FROM public.professional_profiles pp
    JOIN public.profiles pr ON pr.id = pp.user_id
    JOIN auth.users u ON u.id = pp.user_id
    WHERE u.email_confirmed_at IS NOT NULL
    UNION ALL
    SELECT c.id, c.owner_user_id, c.company_name, 'inmobiliario'::text,
           COALESCE(r.work_location, ''), r.travel_radius_km, COALESCE(r.keywords, '{}'::text[]),
           c.phone, c.email, c.created_at
    FROM public.companies c
    LEFT JOIN public.company_requests r ON r.id = c.request_id
    WHERE c.status = 'active'
  ) AS d
  WHERE p_trade IS NULL OR d.trade = p_trade
  ORDER BY d.created_at DESC
  LIMIT 500;
$function$;