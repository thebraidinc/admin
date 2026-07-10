"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const ROLES = [
  { value: "super_admin", label: "Super Admin" },
  { value: "dv_case_manager", label: "DV Case Manager" },
  { value: "case_manager", label: "Case Manager" },
  { value: "reviewer", label: "Reviewer" },
];

export default function StaffActions({
  staffId,
  currentRole,
  isSelf,
}: {
  staffId: string;
  currentRole: string;
  isSelf: boolean;
}) {
  const router = useRouter();
  const [role, setRole] = useState(currentRole);
  const [savingRole, setSavingRole] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [confirmingDeactivate, setConfirmingDeactivate] = useState(false);
  const [deactivating, setDeactivating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRoleChange() {
    setSavingRole(true);
    setError(null);
    const res = await fetch(`/api/staff/${staffId}/role`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    setSavingRole(false);
    if (!res.ok) {
      const body = await res.json();
      setError(body.error ?? "Couldn't update role.");
      return;
    }
    router.refresh();
  }

  async function handleResetPassword() {
    setSendingReset(true);
    setError(null);
    const res = await fetch(`/api/staff/${staffId}/reset-password`, { method: "POST" });
    setSendingReset(false);
    if (!res.ok) {
      const body = await res.json();
      setError(body.error ?? "Couldn't send reset email.");
      return;
    }
    setResetSent(true);
  }

  async function handleDeactivate() {
    setDeactivating(true);
    setError(null);
    const res = await fetch(`/api/staff/${staffId}/deactivate`, { method: "POST" });
    setDeactivating(false);
    if (!res.ok) {
      const body = await res.json();
      setError(body.error ?? "Couldn't deactivate account.");
      return;
    }
    router.push("/staff");
    router.refresh();
  }

  return (
    <div className="space-y-6 max-w-lg">
      {error && (
        <div className="text-sm text-clay bg-clay/10 border border-clay/30 rounded-card p-3">
          {error}
        </div>
      )}

      <div className="card p-6">
        <h2 className="text-sm font-medium text-ink/60 uppercase tracking-wide mb-3">Role</h2>
        <div className="flex gap-3">
          <select className="input" value={role} onChange={(e) => setRole(e.target.value)}>
            {ROLES.map((r) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
          <button
            className="btn-primary shrink-0"
            onClick={handleRoleChange}
            disabled={savingRole || role === currentRole}
          >
            {savingRole ? "Saving…" : "Save"}
          </button>
        </div>
      </div>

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
        {isSelf ? (
          <p className="text-sm text-ink/50">You can't deactivate your own account.</p>
        ) : confirmingDeactivate ? (
          <div className="space-y-3">
            <p className="text-sm text-ink/70">
              This revokes console access immediately and blocks the login. This can't be undone
              from here.
            </p>
            <div className="flex gap-3">
              <button className="btn-danger" onClick={handleDeactivate} disabled={deactivating}>
                {deactivating ? "Deactivating…" : "Yes, deactivate"}
              </button>
              <button className="btn-secondary" onClick={() => setConfirmingDeactivate(false)}>
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button className="btn-danger" onClick={() => setConfirmingDeactivate(true)}>
            Deactivate account
          </button>
        )}
      </div>
    </div>
  );
}
