import { createClient } from "@/lib/supabase/server";

/**
 * Verifies the current request is from an authenticated super_admin.
 * Returns the user + staff row on success, or null if unauthorized.
 * Every /api route in this app must call this before touching the
 * admin (service-role) client.
 */
export async function requireSuperAdmin() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: staffRow } = await supabase
    .from("staff")
    .select("id, full_name, role")
    .eq("id", user.id)
    .maybeSingle();

  if (!staffRow || staffRow.role !== "super_admin") return null;

  return { user, staff: staffRow };
}
