type Confidence = "LOW" | "MEDIUM" | "HIGH";
type RecordState = "PUBLIC" | "UNDER_REVIEW" | "INTERNAL" | "VERIFIED";
type HypStatus = "UNVERIFIED" | "INVESTIGATING" | "SUPPORTED" | "DISPROVED";

export function ConfidenceBadge({ level }: { level: Confidence }) {
  const styles: Record<Confidence, string> = {
    LOW: "border-mute/50 text-mute",
    MEDIUM: "border-violet/60 text-violet-glow",
    HIGH: "border-signal/70 text-signal",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-[10px] uppercase tracking-widest ${styles[level]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      Confidence: {level}
    </span>
  );
}

export function VerificationBadge({ state }: { state: RecordState }) {
  const styles: Record<RecordState, string> = {
    PUBLIC: "border-violet/60 text-violet-glow",
    UNDER_REVIEW: "border-mute/50 text-mute",
    INTERNAL: "border-mute/50 text-mute",
    VERIFIED: "border-signal/70 text-signal",
  };
  const labels: Record<RecordState, string> = {
    PUBLIC: "PUBLISHED",
    UNDER_REVIEW: "UNDER REVIEW",
    INTERNAL: "INTERNAL",
    VERIFIED: "VERIFIED",
  };
  return (
    <span
      className={`inline-flex items-center rounded-sm border px-2 py-0.5 text-[10px] uppercase tracking-widest ${styles[state]}`}
    >
      {labels[state]}
    </span>
  );
}

export function HypothesisStatusBadge({ status }: { status: HypStatus }) {
  const styles: Record<HypStatus, string> = {
    UNVERIFIED: "border-mute/50 text-mute",
    INVESTIGATING: "border-violet/60 text-violet-glow",
    SUPPORTED: "border-signal/70 text-signal",
    DISPROVED: "border-alert/60 text-alert",
  };
  return (
    <span
      className={`inline-flex items-center rounded-sm border px-2 py-0.5 text-[10px] uppercase tracking-widest ${styles[status]}`}
    >
      {status}
    </span>
  );
}
