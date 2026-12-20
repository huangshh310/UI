import type { ComponentProps } from "react";

export type ReviewPhase = "writing" | "reviewing" | "done";
export type SelfReviewSurface = "clean" | "classic";

export interface ReviewRound {
  id: string;
  draft: string;
  critique?: string;
  score?: number;
  phase?: ReviewPhase;
}

export interface ReviewAgent {
  id: string;
  name: string;
  color?: string;
}

export interface SelfReviewLoopProps extends Omit<ComponentProps<"div">, "children"> {
  rounds: readonly ReviewRound[];
  writer?: ReviewAgent;
  critic?: ReviewAgent;
  threshold?: number;
  maxRounds?: number;
  task?: string;
  title?: string;
  surface?: SelfReviewSurface;
}
