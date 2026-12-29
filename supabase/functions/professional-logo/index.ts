import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

// Logos live in profile-avatars/logos/{user id}/, a folder only this function can write,
// so the "2 changes every 6 months" rule (enforced by a database trigger) cannot be bypassed.
const BUCKET = "profile-avatars";
const MAX_BYTES = 2 * 1024 * 1024;
const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Método no permitido" }, 405);

  try {
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    const token = (req.headers.get("Authorization") || "").replace("Bearer ", "");
    const { data: userData, error: userErr } = await admin.auth.getUser(token);
    if (userErr || !userData.user) return json({ error: "No autorizado" }, 401);
    const userId = userData.user.id;

    // Only trade professionals and the person responsible for an agency have a logo.
    const [{ data: trade }, { data: owner }] = await Promise.all([
      admin.from("professional_profiles").select("user_id").eq("user_id", userId).maybeSingle(),
      admin.from("company_members").select("id").eq("user_id", userId).eq("role", "owner").eq("is_active", true).maybeSingle(),
    ]);
    if (!trade && !owner) return json({ error: "Solo las cuentas profesionales pueden subir un logo." }, 403);

    const form = await req.formData().catch(() => null);
    const file = form?.get("file");
    if (!(file instanceof File)) return json({ error: "Falta la imagen del logo." }, 400);
    const ext = EXTENSIONS[file.type];
    if (!ext) return json({ error: "El logo debe ser una imagen JPG, PNG o WebP." }, 400);
    if (file.size === 0 || file.size > MAX_BYTES) return json({ error: "El logo no puede superar 2 MB." }, 400);

    const { data: previous } = await admin
      .from("professional_logo_changes")
      .select("storage_path")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const path = `logos/${userId}/${crypto.randomUUID()}.${ext}`;
    const logoUrl = admin.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;

    // The insert is what the limit trigger checks, so it goes first.
    const { data: row, error: insertErr } = await admin
      .from("professional_logo_changes")
      .insert({ user_id: userId, logo_url: logoUrl, storage_path: path })
      .select("id")
      .single();
    if (insertErr) {
      if (insertErr.message.includes("LOGO_CHANGE_LIMIT")) {
        return json({ error: "Ya has cambiado el logo 2 veces en los últimos 6 meses.", code: "limit" }, 409);
      }
      console.error("logo insert failed", insertErr.message);
      return json({ error: "No se ha podido guardar el logo." }, 500);
    }

    const { error: uploadErr } = await admin.storage
      .from(BUCKET)
      .upload(path, await file.arrayBuffer(), { contentType: file.type, cacheControl: "31536000" });
    if (uploadErr) {
      console.error("logo upload failed", uploadErr.message);
      await admin.from("professional_logo_changes").delete().eq("id", row.id);
      return json({ error: "No se ha podido subir el logo." }, 500);
    }

    if (previous?.storage_path) {
      await admin.storage.from(BUCKET).remove([previous.storage_path]);
    }

    return json({ ok: true, logo_url: logoUrl });
  } catch (e) {
    console.error("professional-logo error", e);
    return json({ error: "Error inesperado" }, 500);
  }
});
