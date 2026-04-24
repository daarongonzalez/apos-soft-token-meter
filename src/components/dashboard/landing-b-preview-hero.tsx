import type { ReactNode } from "react";

const NAVY = "#17499F";
const AMBER = "#FDB515";

type LandingBPreviewHeroProps = {
  /** e.g. `gpt-4o-mini · last 30d` or empty-state copy */
  previewLine: string;
  /** e.g. inferred spend and output token summary */
  footLine: string;
  /** 0–100, width of the accent bar in the “Live preview” card */
  barPercent: number;
  /** optional slot for a link (e.g. back to org) above the main headline */
  eyebrow?: ReactNode;
  /** when true, use a more compact top padding in the app shell */
  compact?: boolean;
};

export function LandingBPreviewHero({
  previewLine,
  footLine,
  barPercent,
  eyebrow,
  compact = false,
}: LandingBPreviewHeroProps) {
  return (
    <div
      className={
        compact
          ? "overflow-hidden rounded-2xl text-white shadow-[var(--shadow-md)]"
          : "mb-10 overflow-hidden rounded-2xl text-white shadow-[var(--shadow-md)]"
      }
      style={{ background: NAVY, fontFamily: "var(--font-body)" }}
    >
      <div className="grid gap-0 md:grid-cols-[1.1fr_1fr]">
        <div
          className={`flex flex-col justify-center px-6 py-8 sm:px-8 md:px-10 md:py-12 ${compact ? "md:pl-0 lg:pl-0" : "lg:px-14"}`}
        >
          {eyebrow}
          <h2
            className="font-display text-3xl font-extrabold leading-[1.05] tracking-[-0.03em] md:text-[2.4rem] md:leading-[1.05] lg:text-[2.6rem]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Measure tokens. Price outputs. Ship with confidence.
          </h2>
          <p className="mt-5 max-w-[480px] text-[17px] leading-relaxed text-white/90">
            Ingest normalized events from your stack, snapshot pricing at write time, and roll up
            to orgs and projects.
          </p>
        </div>
        <div className="flex items-center px-6 pb-8 pt-2 sm:px-8 md:px-8 md:py-10">
          <div
            className="w-full rounded-3xl border border-white/20 p-7 backdrop-blur-[8px]"
            style={{ background: "rgba(255,255,255,0.12)" }}
          >
            <p className="text-xs uppercase tracking-[0.14em] text-white/80">Live preview</p>
            <p
              className="mt-3 font-display text-[22px] font-bold"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {previewLine}
            </p>
            <div className="mt-5 h-1 rounded-full bg-white/20">
              <div
                className="h-full min-w-0 rounded-full"
                style={{ width: `${Math.min(100, Math.max(0, barPercent))}%`, background: AMBER }}
              />
            </div>
            <p className="mt-4 text-sm text-white/90">{footLine}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function formatOutputTokens(n: number): string {
  if (n >= 1_000_000) {
    return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (n >= 1000) {
    return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  }
  return n.toLocaleString();
}
