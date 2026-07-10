import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/auth-guard";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(_request: Request, { params }: { params: { id: string } }) {
  const session = await requireSuperAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  const { data: userData, error: userError } = await admin.auth.admin.getUserById(params.id);
  if (userError || !userData.user?.email) {
    return NextResponse.json({ error: "Couldn't find that account's email." }, { status: 400 });
  }

  const { error } = await admin.auth.resetPasswordForEmail(userData.user.email);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await admin.from("audit_log").insert({
    actor_id: session.user.id,
    actor_role: session.staff.role,
    action: "applicant_password_reset_sent",
    detail: { target_applicant_id: params.id },
  });

  return NextResponse.json({ ok: true });
}
