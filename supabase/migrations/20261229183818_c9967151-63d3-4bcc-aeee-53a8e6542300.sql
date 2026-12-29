CREATE OR REPLACE FUNCTION public.is_valid_trade(p_trade text)
 RETURNS boolean
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO 'public'
AS $function$
  SELECT p_trade IN (
    'carpintero','electricista','fontanero','albanil','pladurista',
    'climatizacion','pintor','cerrajero','cristalero','cubiertas','jardineria','limpieza',
    'mudanzas','energia_solar','seguridad','arquitectura'
  );
$function$;

ALTER TABLE public.professional_profiles DROP CONSTRAINT IF EXISTS professional_profiles_trade_check;
ALTER TABLE public.professional_profiles ADD CONSTRAINT professional_profiles_trade_check
  CHECK (public.is_valid_trade(trade));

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
    IF v_trade IS NULL OR NOT public.is_valid_trade(v_trade) THEN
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