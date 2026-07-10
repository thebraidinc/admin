import { redirect } from "next/navigation";
import Link from "next/link";
import { requireSuperAdmin } from "@/lib/auth-guard";
import { createAdminClient } from "@/lib/supabase/admin";
import Shell from "@/components/Shell";

export default async function ApplicantsPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const session = await requireSuperAdmin();
  if (!session) redirect("/login");

  const admin = createAdminClient();
  const q = searchParams.q?.trim();

  let query = admin
    .from("profiles")
    .select("id, full_name, phone, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  if (q) {
    query = query.ilike("full_name", `%${q}%`);
  }

  const { data: profiles } = await query;

  const { data: userList } = await admin.auth.admin.listUsers({ perPage: 1000 });
  const emailById = new Map(userList?.users.map((u) => [u.id, u.email]) ?? []);

  return (
    <Shell activeName="Applicant Accounts">
      <h1 className="text-2xl text-indigo mb-1">Applicant Accounts</h1>
      <p className="text-sm text-ink/60 mb-6">Search by name. Shows the 100 most recent by default.</p>

      <form className="mb-6 max-w-sm">
        <input
          type="text"
          name="q"
          defaultValue={q}
          placeholder="Search by name…"
          className="input"
        />
      </form>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-sand-deep text-ink/70">
            <tr>
              <th className="text-left px-4 py-3 font-medium">Name</th>
              <th className="text-left px-4 py-3 font-medium">Email</th>
              <th className="text-left px-4 py-3 font-medium">Phone</th>
              <th className="text-left px-4 py-3 font-medium">Joined</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {(profiles ?? []).map((p) => (
              <tr key={p.id} className="border-t border-sand-deep hover:bg-sand/60">
                <td className="px-4 py-3">{p.full_name ?? "—"}</td>
                <td className="px-4 py-3 text-ink/70">{emailById.get(p.id) ?? "—"}</td>
                <td className="px-4 py-3 text-ink/70">{p.phone ?? "—"}</td>
                <td className="px-4 py-3 text-ink/50">
                  {new Date(p.created_at).toLocaleDateString()}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/applicants/${p.id}`} className="text-indigo underline">
                    Manage
                  </Link>
                </td>
              </tr>
            ))}
            {(!profiles || profiles.length === 0) && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-ink/50">
                  No matching accounts.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Shell>
  );
}
