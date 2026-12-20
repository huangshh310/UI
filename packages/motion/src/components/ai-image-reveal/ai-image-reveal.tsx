"use client";

import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useImperativeHandle, useMemo, useRef } from "react";
import { RevealCaption } from "./ai-image-reveal-overlays.js";
import { RevealStageBody } from "./ai-image-reveal-stage.js";
import { useImageRevealController } from "./ai-image-reveal-state.js";
import { DEFAULT_AI_IMAGE_REVEAL_LABELS, sanitizeImageSrc } from "./ai-image-reveal.model.js";
import type {
  AiImageRevealProps,
  AiImageRevealRadius,
  AiImageRevealVariant,
} from "./ai-image-reveal.types.js";
import { REVEAL_SHELL_VARIANT, REVEAL_STAGE_RADIUS } from "./ai-image-reveal.variants.js";

function nativeFigureProps(props: AiImageRevealProps) {
  const {
    ref: _ref,
    src: _src,
    alt: _alt,
    generating: _generating,
    variant: _variant,
    radius: _radius,
    badge: _badge,
    showReplayButton: _showReplayButton,
    actions: _actions,
    aspectRatio: _aspectRatio,
    prompt: _prompt,
    generatingLabel: _generatingLabel,
    labels: _labels,
    colors: _colors,
    density: _density,
    duration: _duration,
    crossOrigin: _crossOrigin,
    onReveal: _onReveal,
    onImageError: _onImageError,
    onRetry: _onRetry,
    onReplay: _onReplay,
    onPhaseChange: _onPhaseChange,
    className: _className,
    ...rest
  } = props;
  return rest;
}

const buildStageClass = (radius: AiImageRevealRadius, variant: AiImageRevealVariant) =>
  cn(
    "relative w-full overflow-hidden bg-muted",
    variant === "default" && "shadow-xs",
    REVEAL_STAGE_RADIUS[radius],
  );

function useRevealRuntime(
  props: AiImageRevealProps,
  boxRef: React.RefObject<HTMLDivElement | null>,
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
) {
  const reduce = Boolean(useReducedMotion());
  const duration = props.duration ?? 2.4;
  const labels = useMemo(
    () => ({ ...DEFAULT_AI_IMAGE_REVEAL_LABELS, ...props.labels }),
    [props.labels],
  );
  const ctrl = useImageRevealController(boxRef, canvasRef, {
    src: sanitizeImageSrc(props.src),
    generating: props.generating,
    colors: props.colors,
    density: props.density ?? 1,
    duration,
    crossOrigin: props.crossOrigin ?? "anonymous",
    onReveal: props.onReveal,
    onImageError: props.onImageError,
    onPhaseChange: props.onPhaseChange,
    reduce,
  });
  useImperativeHandle(props.ref, () => ({ replay: ctrl.replay }), [ctrl.replay]);
  const handleReplay = () => {
    ctrl.replay();
    props.onReplay?.();
  };
  const handleRetry = props.onRetry
    ? () => {
        ctrl.replay();
        props.onRetry?.();
      }
    : undefined;
  return {
    reduce,
    labels,
    generatingLabel: props.generatingLabel ?? labels.generating,
    refineSec: reduce ? 0.3 : duration * 0.56,
    phase: ctrl.phase,
    loadedSrc: ctrl.loadedSrc,
    handleReplay,
    handleRetry,
  };
}

export function AiImageReveal(props: AiImageRevealProps) {
  const variant = props.variant ?? "default";
  const radius = props.radius ?? "lg";
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rt = useRevealRuntime(props, boxRef, canvasRef);

  return (
    <figure
      {...nativeFigureProps(props)}
      data-slot="ai-image-reveal"
      data-phase={rt.phase}
      data-variant={variant}
      aria-busy={rt.phase === "idle" || rt.phase === "gather"}
      className={cn("m-0 w-full", REVEAL_SHELL_VARIANT[variant], props.className)}
    >
      <div
        ref={boxRef}
        data-slot="ai-image-reveal-stage"
        style={{ aspectRatio: String(props.aspectRatio ?? 1) }}
        className={buildStageClass(radius, variant)}
      >
        <RevealStageBody
          loadedSrc={rt.loadedSrc}
          alt={props.alt}
          phase={rt.phase}
          reduce={rt.reduce}
          refineSec={rt.refineSec}
          badge={props.badge}
          generatingLabel={rt.generatingLabel}
          showReplayButton={props.showReplayButton ?? false}
          actions={props.actions}
          labels={rt.labels}
          canvasRef={canvasRef}
          onReplay={rt.handleReplay}
          onRetry={rt.handleRetry}
        />
      </div>
      <RevealCaption
        prompt={props.prompt}
        variant={variant}
        phase={rt.phase}
        alt={props.alt}
        generatingLabel={rt.generatingLabel}
        labels={rt.labels}
      />
    </figure>
  );
}
