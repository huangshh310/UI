/**
 * 分支连线：请求到各模型、回答模型到响应，以及窄屏树形连线。
 */
import { useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  fbkListHeight,
  fbkOutStatus,
  fbkTreeHeight,
  fbkTreePath,
  fbkWidePath,
} from "./fallback-chain.data.js";
import type { FallbackAttempt } from "./fallback-chain.types.js";

interface FbkLinksProps {
  kind: "in" | "out" | "tree";
  attempts: readonly FallbackAttempt[];
  className: string;
}

function FbkRunningLight({ d, reduced }: { d: string; reduced: boolean | null }) {
  if (reduced) return null;
  return (
    <motion.path
      className="fbk-light"
      d={d}
      pathLength={1}
      fill="none"
      stroke="var(--fd-accent)"
      strokeWidth={1.6}
      strokeLinecap="round"
      style={{ strokeDasharray: "0.16 1" }}
      initial={false}
      animate={{ strokeDashoffset: [0, -1.16] }}
      transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
    />
  );
}

export function FallbackChainLinks({ kind, attempts, className }: FbkLinksProps) {
  const motionPreference = useReducedMotion();
  const reduced = useSyncExternalStore(
    subscribeMotion,
    () => motionPreference,
    () => false,
  );
  if (attempts.length === 0) return null;
  const tree = kind === "tree";
  const count = attempts.length;
  const width = tree ? 44 : 48;
  const height = tree ? fbkTreeHeight(count) : fbkListHeight(count);
  return (
    <svg
      className={className}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      focusable="false"
    >
      {attempts.map((attempt, index) => {
        const d = tree ? fbkTreePath(index) : fbkWidePath(index, count, kind === "out");
        const status = kind === "out" ? fbkOutStatus(attempt.status) : attempt.status;
        const running = kind !== "out" && attempt.status === "trying";
        return (
          <g key={attempt.id}>
            <path
              key={`${attempt.id}-${status}`}
              className="fbk-link"
              data-status={status}
              d={d}
              pathLength={1}
            />
            {running && <FbkRunningLight d={d} reduced={reduced} />}
          </g>
        );
      })}
    </svg>
  );
}

const subscribeMotion = () => () => {};
