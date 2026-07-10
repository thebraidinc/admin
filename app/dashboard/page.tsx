import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Shell from "@/components/Shell";

export default async function DashboardPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: staffRow } = await supabase
    .from("staff")
    .select("role, full_name")
    .eq("id", user.id)
    .maybeSingle();
  if (!staffRow || staffRow.role !== "super_admin") redirect("/login");

  const { data: applications } = await supabase
    .from("applications")
    .select("category, status");

  const { count: staffCount } = await supabase
    .from("staff")
    .select("*", { count: "exact", head: true });

  const { count: applicantCount } = await supabase
    .from("profiles")
    .select("*", { count: "exact", head: true });

  const byStatus: Record<string, number> = {};
  const byCategory: Record<string, number> = {};
  for (const app of applications ?? []) {
    byStatus[app.status] = (byStatus[app.status] ?? 0) + 1;
    byCategory[app.category] = (byCategory[app.category] ?? 0) + 1;
  }

  return (
    <Shell activeName="Overview">
      <h1 className="text-2xl text-indigo mb-1">Overview</h1>
      <p className="text-sm text-ink/60 mb-8">Welcome back, {staffRow.full_name ?? user.email}.</p>

      <div className="grid sm:grid-cols-3 gap-4 mb-10">
        <StatCard label="Total applications" value={applications?.length ?? 0} />
        <StatCard label="Staff accounts" value={staffCount ?? 0} />
        <StatCard label="Applicant accounts" value={applicantCount ?? 0} />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="text-sm font-medium text-ink/60 uppercase tracking-wide mb-4">By status</h2>
          <BarList data={byStatus} />
        </div>
        <div className="card p-6">
          <h2 className="text-sm font-medium text-ink/60 uppercase tracking-wide mb-4">By category</h2>
          <BarList data={byCategory} />
        </div>
      </div>
    </Shell>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="card p-6">
      <p className="text-3xl font-display text-indigo">{value}</p>
      <p className="text-sm text-ink/60 mt-1">{label}</p>
    </div>
  );
}

function BarList({ data }: { data: Record<string, number> }) {
  const entries = Object.entries(data);
  const max = Math.max(1, ...entries.map(([, v]) => v));
  if (entries.length === 0) return <p className="text-sm text-ink/50">No data yet.</p>;

  return (
    <div className="space-y-3">
      {entries.map(([key, value]) => (
        <div key={key}>
          <div className="flex justify-between text-xs text-ink/60 mb-1">
            <span className="capitalize">{key.replace("_", " ")}</span>
            <span>{value}</span>
          </div>
          <div className="h-2 rounded-full bg-sand-deep overflow-hidden">
            <div
              className="h-full bg-indigo rounded-full"
              style={{ width: `${(value / max) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
