ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_user_type_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_user_type_check
  CHECK (user_type = ANY (ARRAY['particular'::text, 'empresa'::text, 'profesional'::text]));

CREATE TABLE public.professional_profiles (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  trade text NOT NULL CHECK (trade IN ('carpintero','electricista','fontanero','albanil','pladurista')),
  business_name text NOT NULL DEFAULT '',
  tax_id text NOT NULL,
  work_location text NOT NULL,
  travel_radius_km integer NOT NULL DEFAULT 10 CHECK (travel_radius_km BETWEEN 1 AND 500),
  keywords text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.professional_profiles TO authenticated;
GRANT UPDATE (business_name, work_location, travel_radius_km, keywords) ON public.professional_profiles TO authenticated;
GRANT ALL ON public.professional_profiles TO service_role;

ALTER TABLE public.professional_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Professionals read own profile" ON public.professional_profiles
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'superadmin'));

CREATE POLICY "Professionals update own profile" ON public.professional_profiles
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE TRIGGER update_professional_profiles_updated_at
  BEFORE UPDATE ON public.professional_profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

ALTER TABLE public.company_requests
  ADD COLUMN tax_id text NOT NULL DEFAULT '',
  ADD COLUMN work_location text NOT NULL DEFAULT '',
  ADD COLUMN travel_radius_km integer,
  ADD COLUMN keywords text[] NOT NULL DEFAULT '{}';

CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  md jsonb := COALESCE(new.raw_user_meta_data, '{}'::jsonb);
  v_type text := md->>'user_type';
  v_trade text := md->>'professional_type';
  v_tax text := upper(regexp_replace(COALESCE(md->>'tax_id', ''), '[\s.-]', '', 'g'));
  v_location text := trim(COALESCE(md->>'work_location', ''));
  v_radius integer := 10;
  v_keywords text[] := '{}';
BEGIN
  IF v_type IS NOT NULL AND v_type NOT IN ('particular', 'empresa', 'profesional') THEN
    v_type := 'particular';
  END IF;

  IF v_type = 'profesional' THEN
    IF v_trade IS NULL OR v_trade NOT IN ('carpintero','electricista','fontanero','albanil','pladurista') THEN
      RAISE EXCEPTION 'Tipo de profesional no válido';
    END IF;
    IF v_tax !~ '^[A-Z0-9]{9}$' THEN
      RAISE EXCEPTION 'CIF/NIF no válido';
    END IF;
    IF v_location = '' THEN
      RAISE EXCEPTION 'Falta la zona de trabajo';
    END IF;
    IF (md->>'travel_radius_km') ~ '^[0-9]{1,3}$' THEN
      v_radius := LEAST(GREATEST((md->>'travel_radius_km')::integer, 1), 500);
    END IF;
    IF jsonb_typeof(md->'keywords') = 'array' THEN
      v_keywords := ARRAY(
        SELECT left(trim(x), 60)
        FROM jsonb_array_elements_text(md->'keywords') AS x
        WHERE trim(x) <> ''
        LIMIT 20
      );
    END IF;
  END IF;

  INSERT INTO public.profiles (id, full_name, avatar_url, user_type, company_name, phone, email, platform)
  VALUES (
    new.id,
    md->>'full_name',
    md->>'avatar_url',
    v_type,
    md->>'company_name',
    md->>'phone',
    new.email,
    CASE WHEN v_type = 'profesional' THEN 'nazari' ELSE COALESCE(md->>'platform', 'nazari') END
  );

  IF v_type = 'profesional' THEN
    INSERT INTO public.professional_profiles (user_id, trade, business_name, tax_id, work_location, travel_radius_km, keywords)
    VALUES (new.id, v_trade, left(trim(COALESCE(md->>'company_name', '')), 150), v_tax, left(v_location, 150), v_radius, v_keywords);
  END IF;

  RETURN new;
END;
$function$;

CREATE OR REPLACE FUNCTION public.enforce_company_listing_limit()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_company uuid; v_active boolean; v_status text; v_max int; v_used bigint; v_email text;
BEGIN
  IF EXISTS (SELECT 1 FROM public.professional_profiles pp WHERE pp.user_id = NEW.user_id) THEN
    RAISE EXCEPTION 'Las cuentas de profesionales de oficios no pueden publicar viviendas';
  END IF;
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

CREATE OR REPLACE FUNCTION public.roomie_listing_owner_must_be_particular()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_user_type text;
BEGIN
  SELECT user_type INTO v_user_type FROM public.profiles WHERE id = NEW.user_id;
  IF v_user_type IN ('empresa', 'profesional')
     OR EXISTS (SELECT 1 FROM public.professional_profiles pp WHERE pp.user_id = NEW.user_id) THEN
    RAISE EXCEPTION 'Las cuentas profesionales no pueden publicar en Roomie Finder';
  END IF;
  RETURN NEW;
END;
$function$;