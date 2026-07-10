import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/auth-guard";
import { createAdminClient } from "@/lib/supabase/admin";

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const session = await requireSuperAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { role } = await request.json();
  const validRoles = ["super_admin", "dv_case_manager", "case_manager", "reviewer"];
  if (!validRoles.includes(role)) {
    return NextResponse.json({ error: "Invalid role." }, { status: 400 });
  }

  const admin = createAdminClient();
  const { error } = await admin.from("staff").update({ role }).eq("id", params.id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await admin.from("audit_log").insert({
    actor_id: session.user.id,
    actor_role: session.staff.role,
    action: "staff_role_changed",
    detail: { target_staff_id: params.id, new_role: role },
  });

  return NextResponse.json({ ok: true });
}
