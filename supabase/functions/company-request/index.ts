import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";

const BodySchema = z.object({
  companyName: z.string().trim().min(1).max(150),
  contactName: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().regex(/^[+0-9][0-9\s-]{5,19}$/),
  taxId: z.string().transform((v) => v.toUpperCase().replace(/[\s.-]/g, ""))
    .pipe(z.string().regex(/^(\d{8}[A-Z]|[XYZ]\d{7}[A-Z]|[ABCDEFGHJNPQRSUVW]\d{7}[0-9A-J])$/)),
  workLocation: z.string().trim().min(1).max(150),
  travelRadiusKm: z.number().int().min(1).max(500),
  keywords: z.array(z.string().trim().min(1).max(60)).min(1).max(20),
});

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const parsed = BodySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return json({ error: parsed.error.flatten().fieldErrors }, 400);
    }
    const { companyName, contactName, email, phone, taxId, workLocation, travelRadiusKm, keywords } = parsed.data;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { error: dbError } = await supabase.from("company_requests").insert({
      company_name: companyName,
      contact_name: contactName,
      email,
      phone,
      tax_id: taxId,
      work_location: workLocation,
      travel_radius_km: travelRadiusKm,
      keywords,
    });

    if (dbError) {
      console.error("db insert failed", dbError.message);
      return json({ error: "No se ha podido guardar la solicitud" }, 500);
    }

    // Aviso por correo (best-effort: la solicitud ya está guardada)
    let emailSent = false;
    try {
      const form = new FormData();
      form.append("Empresa", companyName);
      form.append("Persona de contacto", contactName);
      form.append("Email", email);
      form.append("Teléfono", phone);
      form.append("CIF/NIF", taxId);
      form.append("Zona de trabajo", workLocation);
      form.append("Radio de desplazamiento", `${travelRadiusKm} km`);
      form.append("Palabras clave", keywords.join(", "));
      form.append("Tipo de cuenta", "Profesional inmobiliario");
      form.append("_captcha", "false");
      form.append("_subject", "Solicitud de cuenta de empresa en PisoGo");
      form.append("_template", "table");

      const res = await fetch(
        "https://formsubmit.co/ajax/info@nazarihomes.com",
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            Referer: "https://nazarihomes.com/auth",
            Origin: "https://nazarihomes.com",
          },
          body: form,
        },
      );
      const data = await res.json().catch(() => null);
      emailSent = res.ok && String(data?.success) === "true";
      if (!emailSent) console.error("formsubmit not delivered");
    } catch (e) {
      console.error("formsubmit failed", e);
    }

    return json({ ok: true, emailSent });
  } catch (e) {
    console.error("company-request error", e);
    return json({ error: "Error inesperado" }, 500);
  }
});
