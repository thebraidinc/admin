import { redirect } from "next/navigation";
import { requireSuperAdmin } from "@/lib/auth-guard";
import { createAdminClient } from "@/lib/supabase/admin";
import Shell from "@/components/Shell";

export default async function AuditLogPage() {
  const session = await requireSuperAdmin();
  if (!session) redirect("/login");

  const admin = createAdminClient();

  const { data: logs } = await admin
    .from("audit_log")
    .select("id, actor_id, actor_role, action, application_id, detail, created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  const actorIds = [...new Set((logs ?? []).map((l) => l.actor_id))];
  const { data: staffRows } = actorIds.length
    ? await admin.from("staff").select("id, full_name").in("id", actorIds)
    : { data: [] as any[] };
  const nameById = new Map((staffRows ?? []).map((s) => [s.id, s.full_name]));

  return (
    <Shell activeName="Audit Log">
      <h1 className="text-2xl text-indigo mb-1">Audit Log</h1>
      <p className="text-sm text-ink/60 mb-6">
        Most recent 200 actions across the system, including every staff view of an application.
      </p>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-sand-deep text-ink/70">
            <tr>
              <th className="text-left px-4 py-3 font-medium">When</th>
              <th className="text-left px-4 py-3 font-medium">Actor</th>
              <th className="text-left px-4 py-3 font-medium">Action</th>
              <th className="text-left px-4 py-3 font-medium">Application</th>
              <th className="text-left px-4 py-3 font-medium">Detail</th>
            </tr>
          </thead>
          <tbody>
            {(logs ?? []).map((log) => (
              <tr key={log.id} className="border-t border-sand-deep hover:bg-sand/60">
                <td className="px-4 py-3 text-ink/60 whitespace-nowrap">
                  {new Date(log.created_at).toLocaleString()}
                </td>
                <td className="px-4 py-3">
                  {nameById.get(log.actor_id) ?? log.actor_id.slice(0, 8)}
                  {log.actor_role && (
                    <span className="text-ink/40"> · {log.actor_role.replace("_", " ")}</span>
                  )}
                </td>
                <td className="px-4 py-3 capitalize">{log.action.replace(/_/g, " ")}</td>
                <td className="px-4 py-3 text-ink/50 font-mono text-xs">
                  {log.application_id ? log.application_id.slice(0, 8) : "—"}
                </td>
                <td className="px-4 py-3 text-ink/50 text-xs max-w-xs truncate">
                  {log.detail ? JSON.stringify(log.detail) : ""}
                </td>
              </tr>
            ))}
            {(!logs || logs.length === 0) && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-ink/50">
                  No activity logged yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Shell>
  );
}
