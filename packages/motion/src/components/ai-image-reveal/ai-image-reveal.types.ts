import type { ComponentProps, ReactNode, Ref } from "react";

export type AiImageRevealPhase = "idle" | "gather" | "refine" | "done" | "error";

export type AiImageRevealVariant = "default" | "framed" | "glass";

export type AiImageRevealRadius = "md" | "lg" | "xl";

export interface AiImageRevealHandle {
  replay: () => void;
}

export interface AiImageRevealLabels {
  generating: string;
  loadError: string;
  retry: string;
  replay: string;
  replayAriaLabel: string;
  announceError: string;
  announceDone: (alt: string) => string;
}

export interface AiImageRevealProps extends Omit<ComponentProps<"figure">, "children" | "ref"> {
  ref?: Ref<AiImageRevealHandle>;
  src?: string | null;
  alt: string;
  generating?: boolean;
  variant?: AiImageRevealVariant;
  radius?: AiImageRevealRadius;
  badge?: ReactNode;
  showReplayButton?: boolean;
  actions?: ReactNode;
  aspectRatio?: number;
  prompt?: ReactNode;
  generatingLabel?: string;
  labels?: Partial<AiImageRevealLabels>;
  colors?: string[];
  density?: number;
  duration?: number;
  crossOrigin?: "anonymous" | "use-credentials" | "";
  onReveal?: () => void;
  onImageError?: () => void;
  onRetry?: () => void;
  onReplay?: () => void;
  onPhaseChange?: (phase: AiImageRevealPhase) => void;
}
