import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/auth-guard";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(_request: Request, { params }: { params: { id: string } }) {
  const session = await requireSuperAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();

  // Log before deleting — once the user is gone the FK trail disappears.
  await admin.from("audit_log").insert({
    actor_id: session.user.id,
    actor_role: session.staff.role,
    action: "applicant_deleted",
    detail: { target_applicant_id: params.id },
  });

  // Deleting the auth user cascades to profiles -> applications via FK.
  const { error } = await admin.auth.admin.deleteUser(params.id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
