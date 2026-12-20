"use client";

import { animate, motion, useMotionTemplate, useMotionValue } from "motion/react";
import { useEffect, type ReactNode } from "react";
import {
  RevealAuroraBackdrop,
  RevealOverlays,
  RevealScanCurtain,
} from "./ai-image-reveal-overlays.js";
import type { AiImageRevealLabels, AiImageRevealPhase } from "./ai-image-reveal.types.js";
import { REVEAL_EASE_OUT } from "./ai-image-reveal.variants.js";

const RevealBlurBackdrop = ({
  src,
  shown,
  gathering,
  refineSec,
}: {
  src: string;
  shown: boolean;
  gathering: boolean;
  refineSec: number;
}) => (
  <motion.img
    src={src}
    alt=""
    aria-hidden="true"
    draggable={false}
    className="pointer-events-none absolute inset-0 size-full object-cover"
    initial={{ opacity: 0, filter: "blur(30px) saturate(1.12)", scale: 1.07 }}
    animate={{
      opacity: shown ? 1 : gathering ? 0.65 : 0,
      filter: shown ? "blur(12px) saturate(1.04)" : "blur(28px) saturate(1.12)",
      scale: shown ? 1.015 : 1.07,
    }}
    transition={{ duration: shown ? refineSec * 0.9 : 0.45, ease: REVEAL_EASE_OUT }}
  />
);

const RevealSharpCurtain = ({
  src,
  alt,
  phase,
  reduce,
  refineSec,
}: {
  src: string;
  alt: string;
  phase: AiImageRevealPhase;
  reduce: boolean;
  refineSec: number;
}) => {
  const shown = phase === "refine" || phase === "done";
  const sweep = useMotionValue(phase === "done" ? 132 : -8);
  const featherMask = useMotionTemplate`linear-gradient(180deg, #000 0%, #000 calc(${sweep}% - 28%), rgba(0,0,0,0.42) calc(${sweep}% - 12%), transparent ${sweep}%)`;

  useEffect(() => {
    if (reduce) return;
    if (phase === "refine") {
      sweep.set(-8);
      const ctrl = animate(sweep, 132, { duration: refineSec, ease: REVEAL_EASE_OUT });
      return () => ctrl.stop();
    }
    sweep.set(phase === "done" ? 132 : -8);
  }, [phase, reduce, refineSec, sweep]);

  const restScale = reduce ? 1 : 1.025;
  const maskStyle =
    reduce || phase === "done"
      ? undefined
      : { maskImage: featherMask, WebkitMaskImage: featherMask };

  return (
    <motion.img
      src={src}
      alt={shown ? alt : ""}
      draggable={false}
      style={maskStyle}
      className="absolute inset-0 size-full object-cover"
      initial={{ opacity: 0, scale: restScale }}
      animate={{ opacity: shown ? 1 : 0, scale: shown ? 1 : restScale }}
      transition={{ duration: shown ? refineSec * 0.85 : 0.22, ease: REVEAL_EASE_OUT }}
    />
  );
};

const RevealCanvasLayer = ({
  canvasRef,
  phase,
  reduce,
  refineSec,
}: {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  phase: AiImageRevealPhase;
  reduce: boolean;
  refineSec: number;
}) => {
  const shown = phase === "refine" || phase === "done";
  return (
    <motion.canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ visibility: phase === "done" || reduce ? "hidden" : "visible" }}
      initial={false}
      animate={{ opacity: shown ? 0 : 1, filter: phase === "gather" ? "blur(14px)" : "blur(0px)" }}
      transition={{ duration: shown ? refineSec * 0.72 : 0.35, ease: "easeOut" }}
      className="pointer-events-none absolute inset-0 size-full"
    />
  );
};

export interface RevealStageBodyProps {
  loadedSrc: string | null;
  alt: string;
  phase: AiImageRevealPhase;
  reduce: boolean;
  refineSec: number;
  badge?: ReactNode;
  generatingLabel: string;
  showReplayButton: boolean;
  actions?: ReactNode;
  labels: AiImageRevealLabels;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  onReplay: () => void;
  onRetry?: () => void;
}

export const RevealStageBody = ({ canvasRef, ...p }: RevealStageBodyProps) => {
  const shown = p.phase === "refine" || p.phase === "done";
  return (
    <>
      <RevealAuroraBackdrop visible={!shown} reduce={p.reduce} />
      {p.loadedSrc && !p.reduce && (
        <RevealBlurBackdrop
          src={p.loadedSrc}
          shown={shown}
          gathering={p.phase === "gather"}
          refineSec={p.refineSec}
        />
      )}
      <RevealCanvasLayer
        canvasRef={canvasRef}
        phase={p.phase}
        reduce={p.reduce}
        refineSec={p.refineSec}
      />
      {p.loadedSrc && (
        <RevealSharpCurtain
          src={p.loadedSrc}
          alt={p.alt}
          phase={p.phase}
          reduce={p.reduce}
          refineSec={p.refineSec}
        />
      )}
      <RevealScanCurtain phase={p.phase} reduce={p.reduce} refineSec={p.refineSec} />
      <RevealOverlays
        phase={p.phase}
        reduce={p.reduce}
        badge={p.badge}
        generatingLabel={p.generatingLabel}
        showReplayButton={p.showReplayButton}
        actions={p.actions}
        labels={p.labels}
        onReplay={p.onReplay}
        onRetry={p.onRetry}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-foreground/[0.08]"
      />
    </>
  );
};
