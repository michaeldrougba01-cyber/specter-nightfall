import Link from "next/link";

// Public navigation. Deliberately has no link to /owner anywhere —
// the owner dashboard is reached only by someone who already knows to
// type the URL, and even then middleware + auth gate it.
const links = [
  { href: "/", label: "Home" },
  { href: "/submit", label: "Submit a Lead" },
  { href: "/hypotheses", label: "Hypotheses" },
  { href: "/evidence", label: "Evidence Board" },
  { href: "/timeline", label: "Timeline" },
  { href: "/updates", label: "Updates" },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-hairline/80 bg-void/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Link href="/" className="flex items-center gap-3">
          <span className="h-2 w-2 animate-pulseGlow rounded-full bg-signal" aria-hidden />
          <span className="text-sm font-bold tracking-[0.35em] text-bone">
            SPECTER<span className="text-violet-glow">.</span>
          </span>
        </Link>
        <nav className="hidden gap-6 text-xs uppercase tracking-widest text-mute md:flex">
          {links.slice(1).map((l) => (
            <Link key={l.href} href={l.href} className="transition hover:text-signal">
              {l.label}
            </Link>
          ))}
        </nav>
        <Link
          href="/submit"
          className="hidden rounded-sm border border-violet/60 px-4 py-2 text-[11px] uppercase tracking-widest text-violet-glow transition hover:border-signal hover:text-signal md:inline-block"
        >
          Submit Lead
        </Link>
      </div>
      {/* Mobile nav */}
      <nav className="flex gap-4 overflow-x-auto border-t border-hairline/60 px-5 py-2 text-[11px] uppercase tracking-widest text-mute md:hidden">
        {links.slice(1).map((l) => (
          <Link key={l.href} href={l.href} className="shrink-0 transition hover:text-signal">
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
