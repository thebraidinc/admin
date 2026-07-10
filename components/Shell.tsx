import Link from "next/link";
import SignOutButton from "@/components/SignOutButton";

const NAV = [
  { href: "/dashboard", label: "Overview" },
  { href: "/staff", label: "Staff Accounts" },
  { href: "/applicants", label: "Applicant Accounts" },
  { href: "/audit-log", label: "Audit Log" },
];

export default function Shell({
  children,
  activeName,
}: {
  children: React.ReactNode;
  activeName: string;
}) {
  return (
    <div className="min-h-screen flex">
      <aside className="w-60 shrink-0 bg-indigo-deep text-white flex flex-col">
        <div className="px-5 py-6">
          <p className="text-xs uppercase tracking-wide text-white/50">The Braid Inc</p>
          <p className="text-lg font-display">System Admin</p>
        </div>
        <nav className="flex-1 px-3 space-y-1">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-card px-3 py-2 text-sm transition-colors ${
                item.label === activeName
                  ? "bg-white/10 text-white"
                  : "text-white/70 hover:bg-white/5 hover:text-white"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="px-5 py-4 border-t border-white/10">
          <SignOutButton />
        </div>
      </aside>
      <div className="flex-1 bg-sand px-8 py-8 overflow-x-auto">{children}</div>
    </div>
  );
}
