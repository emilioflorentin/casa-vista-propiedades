import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";

const Body = z.object({ confirm: z.literal("ELIMINAR") });

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

type Admin = ReturnType<typeof createClient>;

// Collects every file path under a storage folder, subfolders included.
async function listAll(admin: Admin, bucket: string, prefix: string): Promise<string[]> {
  const paths: string[] = [];
  const { data } = await admin.storage.from(bucket).list(prefix, { limit: 1000 });
  for (const entry of data ?? []) {
    const path = `${prefix}/${entry.name}`;
    if (entry.id === null) paths.push(...(await listAll(admin, bucket, path)));
    else paths.push(path);
  }
  return paths;
}

async function removeFolder(admin: Admin, bucket: string, prefix: string) {
  const paths = await listAll(admin, bucket, prefix);
  for (let i = 0; i < paths.length; i += 100) {
    await admin.storage.from(bucket).remove(paths.slice(i, i + 100));
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Método no permitido" }, 405);

  try {
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    const token = (req.headers.get("Authorization") || "").replace("Bearer ", "");
    const { data: userData, error: userErr } = await admin.auth.getUser(token);
    if (userErr || !userData.user) return json({ error: "No autorizado" }, 401);
    const user = userData.user;

    const parsed = Body.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json({ error: "Confirmación no válida", fields: parsed.error.flatten().fieldErrors }, 400);

    // Accounts that other people depend on are not removed from here.
    const { data: isSuperadmin } = await admin.rpc("has_role", { _user_id: user.id, _role: "superadmin" });
    if (isSuperadmin || (user.email || "").toLowerCase() === "multiservicios@nazarihomes.com") {
      return json({ error: "Esta cuenta de administración no se puede eliminar desde aquí." }, 409);
    }
    const { data: ownedCompany } = await admin
      .from("company_members")
      .select("id")
      .eq("user_id", user.id)
      .eq("role", "owner")
      .maybeSingle();
    if (ownedCompany) {
      return json({ error: "Eres responsable de una empresa. Escríbenos para dar de baja la empresa y su cuenta." }, 409);
    }

    // Rows that do not cascade from the account itself.
    const { data: plans } = await admin.from("property_floor_plans").select("id").eq("user_id", user.id);
    const planIds = (plans ?? []).map((p: { id: string }) => p.id);
    if (planIds.length) await admin.from("room_assignments").delete().in("floor_plan_id", planIds);
    const { data: props } = await admin.from("properties").select("id").eq("user_id", user.id);
    const propIds = (props ?? []).map((p: { id: string }) => p.id);
    if (propIds.length) await admin.from("room_assignments").delete().in("property_id", propIds);

    for (const table of ["property_floor_plans", "roomie_listings", "budgets", "internal_tasks", "company_members"]) {
      const { error } = await admin.from(table).delete().eq("user_id", user.id);
      if (error) console.error(`delete ${table} failed`, error.message);
    }

    await removeFolder(admin, "property-images", user.id);
    await removeFolder(admin, "property-images", `roomie/${user.id}`);
    await removeFolder(admin, "profile-avatars", user.id);
    await removeFolder(admin, "profile-avatars", `logos/${user.id}`);

    // Removes the account; profile, listings, tenant codes and incidents cascade.
    const { error: delErr } = await admin.auth.admin.deleteUser(user.id);
    if (delErr) {
      console.error("deleteUser failed", delErr.message);
      return json({ error: "No se pudo eliminar la cuenta. Inténtalo de nuevo o escríbenos." }, 500);
    }

    return json({ success: true });
  } catch (e) {
    console.error("delete-account error", e);
    return json({ error: "Error inesperado" }, 500);
  }
});
