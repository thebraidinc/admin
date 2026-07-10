import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/auth-guard";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(_request: Request, { params }: { params: { id: string } }) {
  const session = await requireSuperAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (params.id === session.user.id) {
    return NextResponse.json(
      { error: "You can't deactivate your own account." },
      { status: 400 }
    );
  }

  const admin = createAdminClient();

  // Remove the staff row (revokes console access via RLS/role checks)
  // and ban the auth account so the login itself stops working too.
  const { error: staffError } = await admin.from("staff").delete().eq("id", params.id);
  if (staffError) {
    return NextResponse.json({ error: staffError.message }, { status: 400 });
  }

  await admin.auth.admin.updateUserById(params.id, { ban_duration: "876000h" });

  await admin.from("audit_log").insert({
    actor_id: session.user.id,
    actor_role: session.staff.role,
    action: "staff_deactivated",
    detail: { target_staff_id: params.id },
  });

  return NextResponse.json({ ok: true });
}
