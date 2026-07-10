"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ApplicantActions({ applicantId }: { applicantId: string }) {
  const router = useRouter();
  const [sendingReset, setSendingReset] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleResetPassword() {
    setSendingReset(true);
    setError(null);
    const res = await fetch(`/api/applicants/${applicantId}/reset-password`, { method: "POST" });
    setSendingReset(false);
    if (!res.ok) {
      const body = await res.json();
      setError(body.error ?? "Couldn't send reset email.");
      return;
    }
    setResetSent(true);
  }

  async function handleDelete() {
    setDeleting(true);
    setError(null);
    const res = await fetch(`/api/applicants/${applicantId}/deactivate`, { method: "POST" });
    setDeleting(false);
    if (!res.ok) {
      const body = await res.json();
      setError(body.error ?? "Couldn't delete account.");
      return;
    }
    router.push("/applicants");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="text-sm text-clay bg-clay/10 border border-clay/30 rounded-card p-3">
          {error}
        </div>
      )}

      <div className="card p-6">
        <h2 className="text-sm font-medium text-ink/60 uppercase tracking-wide mb-3">Password</h2>
        {resetSent ? (
          <p className="text-sm text-sage">Reset email sent.</p>
        ) : (
          <button className="btn-secondary" onClick={handleResetPassword} disabled={sendingReset}>
            {sendingReset ? "Sending…" : "Send password reset email"}
          </button>
        )}
      </div>

      <div className="card p-6 border-clay/30">
        <h2 className="text-sm font-medium text-clay uppercase tracking-wide mb-3">Danger zone</h2>
        <p className="text-sm text-ink/70 mb-3">
          Deleting this account permanently removes the applicant's login and all of their
          applications. This cannot be undone. Type <strong>DELETE</strong> to confirm.
        </p>
        <div className="flex gap-3">
          <input
            className="input max-w-[160px]"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder="DELETE"
          />
          <button
            className="btn-danger shrink-0"
            disabled={confirmText !== "DELETE" || deleting}
            onClick={handleDelete}
          >
            {deleting ? "Deleting…" : "Delete account"}
          </button>
        </div>
      </div>
    </div>
  );
}
