import { redirect, notFound } from "next/navigation";
import { requireSuperAdmin } from "@/lib/auth-guard";
import { createAdminClient } from "@/lib/supabase/admin";
import Shell from "@/components/Shell";
import StaffActions from "@/components/StaffActions";

export default async function StaffDetailPage({ params }: { params: { id: string } }) {
  const session = await requireSuperAdmin();
  if (!session) redirect("/login");

  const admin = createAdminClient();
  const { data: staffRow } = await admin
    .from("staff")
    .select("id, full_name, role, created_at")
    .eq("id", params.id)
    .maybeSingle();

  if (!staffRow) notFound();

  const { data: userData } = await admin.auth.admin.getUserById(params.id);

  return (
    <Shell activeName="Staff Accounts">
      <h1 className="text-2xl text-indigo mb-1">{staffRow.full_name ?? "Staff member"}</h1>
      <p className="text-sm text-ink/60 mb-8">{userData?.user?.email}</p>

      <StaffActions
        staffId={staffRow.id}
        currentRole={staffRow.role}
        isSelf={staffRow.id === session.user.id}
      />
    </Shell>
  );
}
