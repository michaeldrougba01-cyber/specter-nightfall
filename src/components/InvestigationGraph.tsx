// Signature homepage element: an ambient node graph representing the
// shape of an open investigation — leads (dim, unresolved), hypotheses
// (violet, mid-confidence), and verified findings (green, anchored) all
// tied to a central case node. Pure SVG + CSS animation, no client JS,
// so it degrades gracefully and respects prefers-reduced-motion via the
// global rule in globals.css.
export default function InvestigationGraph() {
  const nodes = [
    { id: "case", x: 300, y: 200, r: 10, kind: "case" },
    { id: "l1", x: 90, y: 90, r: 5, kind: "lead" },
    { id: "l2", x: 70, y: 230, r: 4, kind: "lead" },
    { id: "l3", x: 140, y: 330, r: 5, kind: "lead" },
    { id: "h1", x: 420, y: 80, r: 6, kind: "hyp" },
    { id: "h2", x: 470, y: 250, r: 6, kind: "hyp" },
    { id: "v1", x: 300, y: 340, r: 7, kind: "verified" },
    { id: "v2", x: 210, y: 60, r: 6, kind: "verified" },
  ];
  const edges = [
    ["case", "l1"], ["case", "l2"], ["case", "l3"],
    ["case", "h1"], ["case", "h2"], ["case", "v1"], ["case", "v2"],
    ["h1", "v2"], ["h2", "v1"],
  ];
  const colorFor: Record<string, string> = {
    case: "#A78BFA",
    lead: "#6E6B7E",
    hyp: "#7C3AED",
    verified: "#3FEBA5",
  };
  const find = (id: string) => nodes.find((n) => n.id === id)!;

  return (
    <svg
      viewBox="0 0 560 400"
      className="h-full w-full opacity-90"
      role="img"
      aria-label="Animated graph of connected investigation nodes: leads, hypotheses, and verified findings linked to the central case file."
    >
      <defs>
        <radialGradient id="caseGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#A78BFA" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#A78BFA" stopOpacity="0" />
        </radialGradient>
      </defs>

      {edges.map(([a, b], i) => {
        const na = find(a);
        const nb = find(b);
        return (
          <line
            key={i}
            x1={na.x} y1={na.y} x2={nb.x} y2={nb.y}
            stroke="#232030"
            strokeWidth={1}
          />
        );
      })}

      {edges.map(([a, b], i) => {
        const na = find(a);
        const nb = find(b);
        return (
          <line
            key={`pulse-${i}`}
            x1={na.x} y1={na.y} x2={nb.x} y2={nb.y}
            stroke={colorFor[find(b).kind]}
            strokeWidth={1.4}
            strokeDasharray="6 220"
            opacity={0.85}
          >
            <animate
              attributeName="stroke-dashoffset"
              from="226" to="0"
              dur={`${3 + (i % 4)}s`}
              begin={`${i * 0.4}s`}
              repeatCount="indefinite"
            />
          </line>
        );
      })}

      <circle cx={300} cy={200} r={60} fill="url(#caseGlow)" />

      {nodes.map((n) => (
        <g key={n.id}>
          <circle
            cx={n.x} cy={n.y} r={n.r + 6}
            fill={colorFor[n.kind]}
            opacity={0.12}
          />
          <circle
            cx={n.x} cy={n.y} r={n.r}
            fill={n.kind === "case" ? "#07070A" : colorFor[n.kind]}
            stroke={colorFor[n.kind]}
            strokeWidth={n.kind === "case" ? 2 : 0}
          />
        </g>
      ))}
    </svg>
  );
}
