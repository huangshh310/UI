"use client";

import { ArrowRight } from "lucide-react";

// 每段交接占下排一列，上排多一列。中间代理的入点和出点各向外移开，避免两条线重合。
const transferPath = (index: number, count: number) => {
  const scale = 400 / (count + 1);
  const start = (count / 2 - index) * scale;
  const inset = 0.13 * count * scale;
  const left = start + (index > 0 ? inset : 0);
  const right = start + count * scale - (index < count - 1 ? inset : 0);
  const bend = Math.min(28, (right - left) / 4);
  return `M${left} 0 Q${left} 36 ${left + bend} 36 H${right - bend} Q${right} 36 ${right} 0`;
};

const Pulse = ({ d }: { d: string }) => (
  <g fill="none" stroke="currentColor" strokeLinecap="round">
    <path d={d} vectorEffect="non-scaling-stroke" strokeWidth="1.5" strokeOpacity="0.36" />
    <path
      data-flow="trail"
      d={d}
      pathLength="1"
      strokeWidth="3"
      strokeOpacity="0.35"
      strokeDasharray="0.12 2"
    />
    <path
      data-flow="glow"
      d={d}
      pathLength="1"
      strokeWidth="12"
      strokeOpacity="0.14"
      strokeDasharray="0.001 2"
    />
    <path data-flow="head" d={d} pathLength="1" strokeWidth="6" strokeDasharray="0.001 2" />
  </g>
);

export const HandoffConnector = ({ index, count }: { index: number; count: number }) => (
  <div
    data-slot="agent-handoff-connectors"
    aria-hidden="true"
    className="pointer-events-none relative flex items-center justify-center text-info"
  >
    <svg
      data-track="wide"
      viewBox="0 0 400 72"
      preserveAspectRatio="none"
      className="absolute inset-0 size-full overflow-visible"
    >
      <path
        d="M200 36 V72"
        stroke="currentColor"
        strokeOpacity="0.36"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
      />
      <Pulse d={transferPath(index, count)} />
    </svg>
    <svg
      data-track="narrow"
      width="12"
      height="56"
      viewBox="0 0 12 56"
      className="absolute overflow-visible"
    >
      <Pulse d="M6 0 V56" />
    </svg>
    <span className="relative inline-flex size-6 items-center justify-center rounded-full border border-solid border-info/25 bg-card shadow-sm">
      <ArrowRight className="size-3.5" strokeWidth={2.25} />
    </span>
  </div>
);
