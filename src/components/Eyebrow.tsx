export default function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.3em] text-signal/90">
      <span className="h-px w-8 bg-signal/60" />
      {children}
    </div>
  );
}
