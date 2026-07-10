import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/auth-guard";
import { createAdminClient } from "@/lib/supabase/admin";

function generateTempPassword() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%";
  let out = "";
  for (let i = 0; i < 14; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export async function POST(request: Request) {
  const session = await requireSuperAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { fullName, email, role } = await request.json();
  const validRoles = ["super_admin", "dv_case_manager", "case_manager", "reviewer"];
  if (!fullName || !email || !validRoles.includes(role)) {
    return NextResponse.json({ error: "Missing or invalid fields." }, { status: 400 });
  }

  const admin = createAdminClient();
  const tempPassword = generateTempPassword();

  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    password: tempPassword,
    email_confirm: true,
    user_metadata: { full_name: fullName },
  });

  if (createError || !created.user) {
    return NextResponse.json(
      { error: createError?.message ?? "Couldn't create the auth account." },
      { status: 400 }
    );
  }

  const { error: staffError } = await admin.from("staff").insert({
    id: created.user.id,
    full_name: fullName,
    role,
  });

  if (staffError) {
    // Roll back the orphaned auth user so we don't leave a login with no role.
    await admin.auth.admin.deleteUser(created.user.id);
    return NextResponse.json({ error: staffError.message }, { status: 400 });
  }

  await admin.from("audit_log").insert({
    actor_id: session.user.id,
    actor_role: session.staff.role,
    action: "staff_created",
    detail: { created_staff_id: created.user.id, role },
  });

  return NextResponse.json({ tempPassword });
}
