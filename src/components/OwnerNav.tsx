"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

const items = [
  { href: "/owner", label: "Dashboard" },
  { href: "/owner/leads", label: "Leads" },
  { href: "/owner/hypotheses", label: "Hypotheses" },
  { href: "/owner/evidence", label: "Evidence" },
  { href: "/owner/timeline", label: "Timeline" },
  { href: "/owner/updates", label: "Updates" },
];

export default function OwnerNav() {
  const pathname = usePathname();
  return (
    <aside className="w-48 shrink-0">
      <div className="sticky top-8">
        <p className="mb-1 text-[10px] uppercase tracking-widest text-mute/60">Owner Console</p>
        <p className="mb-6 text-xs font-semibold uppercase tracking-widest text-violet-glow">
          Project Nightfall
        </p>
        <nav className="space-y-1 text-xs uppercase tracking-widest">
          {items.map((it) => {
            const active = pathname === it.href;
            return (
              <Link
                key={it.href}
                href={it.href}
                className={`block rounded-sm px-3 py-2 transition ${
                  active ? "bg-violet/15 text-violet-glow" : "text-mute hover:text-signal"
                }`}
              >
                {it.label}
              </Link>
            );
          })}
        </nav>
        <button
          onClick={() => signOut({ callbackUrl: "/owner/login" })}
          className="mt-8 w-full rounded-sm border border-hairline px-3 py-2 text-xs uppercase tracking-widest text-mute hover:border-alert hover:text-alert"
        >
          Sign Out
        </button>
      </div>
    </aside>
  );
}
