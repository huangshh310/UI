"use client";

/**
 * AiImageReveal：C 端 AI 图像生成显影组件，
 * 呈现潜空间大气光雾等待、低频色场凝聚、羽化渐进光学合焦与美术馆级磨砂画框。
 */
import { cn } from "@matt-ui/utils";
import { animate, motion, useMotionTemplate, useMotionValue, useReducedMotion } from "motion/react";
import { forwardRef, useEffect, useImperativeHandle, useRef, type ReactNode } from "react";
import {
  RevealAuroraBackdrop,
  RevealCaption,
  RevealOverlays,
  RevealScanCurtain,
} from "./ai-image-reveal-overlays.js";
import { useImageRevealController } from "./ai-image-reveal-state.js";
import type {
  AiImageRevealHandle,
  AiImageRevealPhase,
  AiImageRevealProps,
  AiImageRevealVariant,
} from "./ai-image-reveal.types.js";
import {
  REVEAL_EASE_OUT,
  REVEAL_SHELL_VARIANT,
  REVEAL_STAGE_RADIUS,
} from "./ai-image-reveal.variants.js";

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

interface RevealSharpCurtainProps {
  src: string;
  alt: string;
  phase: AiImageRevealPhase;
  reduce: boolean;
  refineSec: number;
}

/** 通过动态羽化线性渐变遮罩实现自上而下的无接缝光学合焦显影 */
const RevealSharpCurtain = ({ src, alt, phase, reduce, refineSec }: RevealSharpCurtainProps) => {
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

interface RevealStageBodyProps {
  loadedSrc: string | null;
  alt: string;
  phase: AiImageRevealPhase;
  reduce: boolean;
  refineSec: number;
  badge?: string;
  generatingLabel: string;
  showReplayButton: boolean;
  actions?: ReactNode;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  onRetry: () => void;
}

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

const RevealStageBody = ({ canvasRef, ...p }: RevealStageBodyProps) => {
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
        onRetry={p.onRetry}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-black/[0.06] dark:ring-white/[0.09]"
      />
    </>
  );
};

const extractRevealOptions = (props: AiImageRevealProps) => {
  const {
    src,
    alt,
    generating,
    variant = "default",
    radius = "lg",
    badge,
    showReplayButton = false,
    actions,
    aspectRatio = 1,
    prompt,
    generatingLabel = "正在生成图像",
    colors,
    density = 1,
    duration = 2.4,
    crossOrigin = "anonymous",
    onReveal,
    onImageError,
    className,
    ...rest
  } = props;
  return {
    ctrlInput: { src, generating, colors, density, duration, crossOrigin, onReveal, onImageError },
    view: {
      alt,
      variant,
      radius,
      badge,
      showReplayButton,
      actions,
      aspectRatio,
      prompt,
      generatingLabel,
      duration,
      className,
      rest,
    },
  };
};

type RevealViewOptions = ReturnType<typeof extractRevealOptions>["view"];

const buildStageClass = (radius: RevealViewOptions["radius"], variant: AiImageRevealVariant) =>
  cn(
    "relative w-full overflow-hidden bg-[#f4f3ef] dark:bg-[#141417]",
    variant === "default" && "shadow-xs",
    REVEAL_STAGE_RADIUS[radius],
  );

export const AiImageReveal = forwardRef<AiImageRevealHandle, AiImageRevealProps>(
  function AiImageReveal(props, ref) {
    const reduce = Boolean(useReducedMotion());
    const boxRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const { ctrlInput, view } = extractRevealOptions(props);
    const { phase, loadedSrc, replay } = useImageRevealController(boxRef, canvasRef, {
      ...ctrlInput,
      reduce,
    });
    useImperativeHandle(ref, () => ({ replay }), [replay]);

    return (
      <figure
        {...view.rest}
        data-slot="ai-image-reveal"
        data-phase={phase}
        data-variant={view.variant}
        aria-busy={phase === "idle" || phase === "gather"}
        className={cn("m-0 w-full", REVEAL_SHELL_VARIANT[view.variant], view.className)}
      >
        <div
          ref={boxRef}
          style={{ aspectRatio: String(view.aspectRatio) }}
          className={buildStageClass(view.radius, view.variant)}
        >
          <RevealStageBody
            loadedSrc={loadedSrc}
            alt={view.alt}
            phase={phase}
            reduce={reduce}
            refineSec={reduce ? 0.3 : view.duration * 0.56}
            badge={view.badge}
            generatingLabel={view.generatingLabel}
            showReplayButton={view.showReplayButton}
            actions={view.actions}
            canvasRef={canvasRef}
            onRetry={replay}
          />
        </div>
        <RevealCaption
          prompt={view.prompt}
          variant={view.variant}
          phase={phase}
          alt={view.alt}
          generatingLabel={view.generatingLabel}
        />
      </figure>
    );
  },
);
