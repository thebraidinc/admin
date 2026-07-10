"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const ROLES = [
  { value: "super_admin", label: "Super Admin — full system access" },
  { value: "dv_case_manager", label: "DV Case Manager — sees DV + general applications" },
  { value: "case_manager", label: "Case Manager — general applications only" },
  { value: "reviewer", label: "Reviewer — general applications only" },
];

export default function CreateStaffForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("case_manager");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tempPassword, setTempPassword] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await fetch("/api/staff/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName, email, role }),
    });
    const body = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(body.error ?? "Couldn't create the account.");
      return;
    }

    setTempPassword(body.tempPassword);
    router.refresh();
  }

  if (tempPassword) {
    return (
      <div className="card p-6 border-sage/40 bg-sage/5">
        <h3 className="text-lg text-indigo mb-1">Account created</h3>
        <p className="text-sm text-ink/70 mb-3">
          Share these credentials with {fullName} securely (not over unencrypted email/SMS).
          They should change the password after first login.
        </p>
        <div className="bg-white rounded-card border border-sand-deep p-3 font-mono text-sm">
          <p>Email: {email}</p>
          <p>Temporary password: {tempPassword}</p>
        </div>
        <button
          className="btn-secondary mt-4"
          onClick={() => {
            setTempPassword(null);
            setOpen(false);
            setFullName("");
            setEmail("");
            setRole("case_manager");
          }}
        >
          Done
        </button>
      </div>
    );
  }

  if (!open) {
    return (
      <button className="btn-primary" onClick={() => setOpen(true)}>
        + New staff account
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card p-6 space-y-4 max-w-lg">
      {error && (
        <div className="text-sm text-clay bg-clay/10 border border-clay/30 rounded-card p-3">
          {error}
        </div>
      )}
      <div>
        <label className="label">Full name</label>
        <input required className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} />
      </div>
      <div>
        <label className="label">Email</label>
        <input required type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div>
        <label className="label">Role</label>
        <select className="input" value={role} onChange={(e) => setRole(e.target.value)}>
          {ROLES.map((r) => (
            <option key={r.value} value={r.value}>{r.label}</option>
          ))}
        </select>
      </div>
      <div className="flex gap-3">
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? "Creating…" : "Create account"}
        </button>
        <button type="button" className="btn-secondary" onClick={() => setOpen(false)}>
          Cancel
        </button>
      </div>
    </form>
  );
}
