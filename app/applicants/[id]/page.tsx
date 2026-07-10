import { redirect, notFound } from "next/navigation";
import { requireSuperAdmin } from "@/lib/auth-guard";
import { createAdminClient } from "@/lib/supabase/admin";
import { CATEGORY_META } from "@/lib/questions";
import Shell from "@/components/Shell";
import ApplicantActions from "@/components/ApplicantActions";

export default async function ApplicantDetailPage({ params }: { params: { id: string } }) {
  const session = await requireSuperAdmin();
  if (!session) redirect("/login");

  const admin = createAdminClient();

  const { data: profile } = await admin
    .from("profiles")
    .select("id, full_name, phone, created_at")
    .eq("id", params.id)
    .maybeSingle();
  if (!profile) notFound();

  const { data: userData } = await admin.auth.admin.getUserById(params.id);

  const { data: applications } = await admin
    .from("applications")
    .select("id, category, status, created_at")
    .eq("applicant_id", params.id)
    .order("created_at", { ascending: false });

  return (
    <Shell activeName="Applicant Accounts">
      <h1 className="text-2xl text-indigo mb-1">{profile.full_name ?? "Applicant"}</h1>
      <p className="text-sm text-ink/60 mb-8">
        {userData?.user?.email} {profile.phone ? `· ${profile.phone}` : ""}
      </p>

      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-sm font-medium text-ink/60 uppercase tracking-wide mb-3">
            Applications ({applications?.length ?? 0})
          </h2>
          <div className="space-y-2">
            {(applications ?? []).map((a) => (
              <div key={a.id} className="card p-4">
                <p className="font-medium text-sm">{CATEGORY_META[a.category]?.label ?? a.category}</p>
                <p className="text-xs text-ink/50 capitalize">{a.status.replace("_", " ")}</p>
              </div>
            ))}
            {(!applications || applications.length === 0) && (
              <p className="text-sm text-ink/50">No applications yet.</p>
            )}
          </div>
        </div>

        <ApplicantActions applicantId={profile.id} />
      </div>
    </Shell>
  );
}
