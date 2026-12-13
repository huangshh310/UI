import type { AwayItemKind } from "./away-summary.types.js";

function NeedsYouMark() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" className="overflow-visible">
      <circle data-slot="away-halo" cx="7" cy="7" r="5.25" className="fill-warning" />
      <circle cx="7" cy="7" r="5.25" fill="none" strokeWidth="1.5" className="stroke-warning" />
      <circle cx="7" cy="7" r="2.25" className="fill-warning" />
    </svg>
  );
}

function FailedMark() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
      <circle cx="7" cy="7" r="6" className="fill-destructive" />
      <path
        d="M7 4v3.4"
        strokeWidth="1.5"
        strokeLinecap="round"
        className="stroke-destructive-foreground"
      />
      <circle cx="7" cy="9.8" r="0.85" className="fill-destructive-foreground" />
    </svg>
  );
}

function DoneMark() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
      <circle cx="7" cy="7" r="6" className="fill-info" />
      <path
        data-slot="away-tick"
        d="M4.3 7.2 6.1 9 9.7 5.2"
        fill="none"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        className="stroke-info-foreground"
      />
    </svg>
  );
}

export function AwayMark({ kind, pop }: { kind: AwayItemKind; pop: boolean }) {
  return (
    <span
      data-slot="away-mark"
      data-pop={pop ? "true" : undefined}
      className="relative grid size-3.5 shrink-0 place-items-center"
    >
      {kind === "needs-you" ? <NeedsYouMark /> : kind === "failed" ? <FailedMark /> : <DoneMark />}
    </span>
  );
}
