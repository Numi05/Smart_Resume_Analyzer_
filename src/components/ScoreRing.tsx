interface Props { score: number; tone: "success" | "primary" | "warning" }

export function ScoreRing({ score, tone }: Props) {
  const size = 168;
  const stroke = 12;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (score / 100) * c;
  const colorClass =
    tone === "success" ? "text-success"
    : tone === "warning" ? "text-warning"
    : "text-primary";
  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2} cy={size / 2} r={r}
          strokeWidth={stroke} fill="none"
          className="stroke-border/60"
        />
        <circle
          cx={size / 2} cy={size / 2} r={r}
          strokeWidth={stroke} fill="none" strokeLinecap="round"
          className={`${colorClass} transition-all duration-700`}
          stroke="currentColor"
          strokeDasharray={c}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-semibold tracking-tight text-foreground tabular-nums">{score}</span>
        <span className="text-xs uppercase tracking-wider text-muted-foreground mt-0.5">ATS Score</span>
      </div>
    </div>
  );
}