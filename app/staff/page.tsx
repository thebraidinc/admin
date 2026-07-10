import { redirect } from "next/navigation";
import Link from "next/link";
import { requireSuperAdmin } from "@/lib/auth-guard";
import { createAdminClient } from "@/lib/supabase/admin";
import Shell from "@/components/Shell";
import CreateStaffForm from "@/components/CreateStaffForm";

export default async function StaffPage() {
  const session = await requireSuperAdmin();
  if (!session) redirect("/login");

  const admin = createAdminClient();

  const { data: staffRows } = await admin
    .from("staff")
    .select("id, full_name, role, created_at")
    .order("created_at", { ascending: false });

  // Cross-reference emails from auth (not stored on the staff table itself).
  const { data: userList } = await admin.auth.admin.listUsers({ perPage: 1000 });
  const emailById = new Map(userList?.users.map((u) => [u.id, u.email]) ?? []);

  return (
    <Shell activeName="Staff Accounts">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl text-indigo">Staff Accounts</h1>
          <p className="text-sm text-ink/60">Create staff logins and manage roles.</p>
        </div>
      </div>

      <CreateStaffForm />

      <div className="card overflow-hidden mt-8">
        <table className="w-full text-sm">
          <thead className="bg-sand-deep text-ink/70">
            <tr>
              <th className="text-left px-4 py-3 font-medium">Name</th>
              <th className="text-left px-4 py-3 font-medium">Email</th>
              <th className="text-left px-4 py-3 font-medium">Role</th>
              <th className="text-left px-4 py-3 font-medium">Added</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {(staffRows ?? []).map((s) => (
              <tr key={s.id} className="border-t border-sand-deep hover:bg-sand/60">
                <td className="px-4 py-3">{s.full_name ?? "—"}</td>
                <td className="px-4 py-3 text-ink/70">{emailById.get(s.id) ?? "—"}</td>
                <td className="px-4 py-3 capitalize">{s.role.replace("_", " ")}</td>
                <td className="px-4 py-3 text-ink/50">
                  {new Date(s.created_at).toLocaleDateString()}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/staff/${s.id}`} className="text-indigo underline">
                    Manage
                  </Link>
                </td>
              </tr>
            ))}
            {(!staffRows || staffRows.length === 0) && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-ink/50">
                  No staff accounts yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Shell>
  );
}
