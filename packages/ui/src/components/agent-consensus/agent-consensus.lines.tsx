"use client";

import { useLayoutEffect, useRef } from "react";
import type { Answer, Ballot, ConsensusResult } from "./agent-consensus.model.js";

// 两列均以中线为原点，横向缩放不改变行间距和线宽。
const center = (height: number, count: number, index: number, stride: number) =>
  height / 2 + (index - (count - 1) / 2) * stride;

const lineEnd = (ballot: Ballot, answer: Answer, count: number, height: number) => {
  const size = answer.voters.length;
  const spread = Math.min(5, 32 / Math.max(1, size - 1));
  return center(height, count, answer.index, 68) + (ballot.position - (size - 1) / 2) * spread;
};

const curve = (y: number, end: number) => `M0 ${y} C100 ${y} 124 ${end} 224 ${end}`;

// 部分浏览器不支持过渡 SVG 的 d 属性。连续改票从上一帧的实际位置继续。
const VoteLine = ({
  y,
  end,
  color,
  minority,
}: {
  y: number;
  end: number;
  color: string;
  minority: boolean;
}) => {
  const ref = useRef<SVGPathElement>(null);
  const position = useRef(end);
  useLayoutEffect(() => {
    const path = ref.current;
    const from = position.current;
    if (!path || from === end) return;
    const duration = Number.parseFloat(getComputedStyle(path).animationDuration) * 1000;
    if (!duration || !path.getClientRects().length) {
      position.current = end;
      return;
    }
    const start = performance.now();
    let frame: number;
    const draw = (now: number) => {
      const t = Math.max(0, Math.min(1, (now - start) / duration));
      position.current = from + (end - from) * t * t * (3 - 2 * t);
      path.setAttribute("d", curve(y, position.current));
      if (t < 1) frame = requestAnimationFrame(draw);
    };
    draw(start);
    return () => cancelAnimationFrame(frame);
  }, [y, end]);
  return (
    <path
      ref={ref}
      d={curve(y, end)}
      stroke={color}
      strokeWidth={1.4}
      vectorEffect="non-scaling-stroke"
      strokeLinecap="round"
      strokeDasharray={minority ? "2 3" : undefined}
      opacity={minority ? 0.55 : 0.9}
    />
  );
};

export const ConsensusLines = ({ result }: { result: ConsensusResult }) => {
  const { ballots, answers, winner } = result;
  const height = Math.max(ballots.length * 42 - 6, answers.length * 68 - 10);
  return (
    <svg
      data-slot="consensus-lines"
      aria-hidden="true"
      className="hidden w-full overflow-visible @min-[540px]:block"
      height={height}
      viewBox={`0 0 224 ${height}`}
      preserveAspectRatio="none"
      fill="none"
    >
      {ballots.map((ballot) => {
        const { agent, index, answer, color } = ballot;
        if (!answer) return null;
        const y = center(height, ballots.length, index, 42);
        const end = lineEnd(ballot, answer, answers.length, height);
        const minority = !!winner && answer !== winner;
        return <VoteLine key={agent.id} y={y} end={end} color={color} minority={minority} />;
      })}
    </svg>
  );
};
