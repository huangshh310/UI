"use client";

import { cn } from "@matt-ui/utils";
import { ArrowDown, ArrowUp } from "lucide-react";
import { animate, motion } from "motion/react";
import { useEffect, useRef } from "react";
import { cbDeltaBadge } from "./compact-breakdown.variants.js";

export function RollingMetricNumber({
  value,
  format,
  reduced,
  className,
}: {
  value: number;
  format: (v: number) => string;
  reduced: boolean;
  className?: string;
}) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const prevRef = useRef(value);

  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;
    if (reduced) {
      prevRef.current = value;
      el.textContent = format(value);
      return;
    }
    const from = prevRef.current;
    prevRef.current = value;
    const ctrl = animate(from, value, {
      duration: 0.34,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        el.textContent = format(latest);
      },
    });
    return () => ctrl.stop();
  }, [value, format, reduced]);

  return (
    <span aria-hidden="true" className={className} ref={spanRef}>
      {format(value)}
    </span>
  );
}

export function DeltaBadge({ delta, reduced }: { delta: number; reduced: boolean }) {
  const up = delta >= 0;
  const formatted = `${Math.abs(delta).toFixed(delta % 1 === 0 ? 0 : 1)}%`;
  return (
    <motion.span
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        cbDeltaBadge,
        up ? "bg-success/12 text-success" : "bg-destructive/12 text-destructive",
      )}
      data-up={up ? "true" : "false"}
      initial={reduced ? false : { opacity: 0, scale: 0.92 }}
      transition={reduced ? { duration: 0 } : { duration: 0.22 }}
    >
      {up ? (
        <ArrowUp aria-hidden="true" className="size-3 shrink-0" />
      ) : (
        <ArrowDown aria-hidden="true" className="size-3 shrink-0" />
      )}
      <span>{formatted}</span>
    </motion.span>
  );
}
