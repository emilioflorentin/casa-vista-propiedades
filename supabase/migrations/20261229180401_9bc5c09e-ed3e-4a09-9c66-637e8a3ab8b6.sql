-- yearly history wipe runs inside the database
SELECT cron.schedule(
  'cleanup-history-yearly-db',
  '5 0 1 1 *',
  $$DELETE FROM public.incident_history WHERE created_at <= now()$$
);

-- company requests: superadmin only
DROP POLICY IF EXISTS "Nazari staff can read company requests" ON public.company_requests;
DROP POLICY IF EXISTS "Superadmin can view company requests" ON public.company_requests;
CREATE POLICY "Superadmin can view company requests"
ON public.company_requests FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'superadmin'));

-- listing limit also for accounts outside a company
CREATE OR REPLACE FUNCTION public.enforce_company_listing_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE v_company uuid; v_active boolean; v_status text; v_max int; v_used bigint; v_email text;
BEGIN
  SELECT m.company_id, m.is_active INTO v_company, v_active FROM public.company_members m WHERE m.user_id = NEW.user_id;
  IF v_company IS NULL THEN
    SELECT lower(u.email) INTO v_email FROM auth.users u WHERE u.id = NEW.user_id;
    IF v_email LIKE '%@nazarihomes.com' OR public.has_role(NEW.user_id, 'superadmin') THEN
      RETURN NEW;
    END IF;
    SELECT count(*) INTO v_used FROM public.properties pr WHERE pr.user_id = NEW.user_id;
    IF v_used >= 3 THEN
      RAISE EXCEPTION 'Puedes publicar un máximo de 3 anuncios';
    END IF;
    RETURN NEW;
  END IF;
  IF NOT v_active THEN RAISE EXCEPTION 'Tu cuenta de asesor está desactivada'; END IF;
  SELECT c.status, COALESCE(c.custom_max_listings, p.max_listings, 0) INTO v_status, v_max
    FROM public.companies c LEFT JOIN public.plans p ON p.id=c.plan_id WHERE c.id=v_company;
  IF v_status <> 'active' THEN RAISE EXCEPTION 'La empresa no está activa'; END IF;
  SELECT count(*) INTO v_used FROM public.properties pr JOIN public.company_members m ON m.user_id=pr.user_id WHERE m.company_id=v_company;
  IF v_used >= v_max THEN RAISE EXCEPTION 'La empresa ha alcanzado el límite de % anuncios de su plan', v_max; END IF;
  RETURN NEW;
END; $function$;