import type { ComponentProps, ReactNode } from "react";

export interface MemoryFeedback {
  id: string;
  text: string;
  author?: string;
  source?: { label: string; icon?: ReactNode };
  at?: string;
  rule?: string;
}

export interface MemoryRule {
  id: string;
  text: string;
  topic?: string;
  color?: string;
  used?: number;
  state?: "new" | "kept";
}

export interface FeedbackMemoryProps extends Omit<ComponentProps<"section">, "children"> {
  feedback: readonly MemoryFeedback[];
  rules: readonly MemoryRule[];
  agent?: { id: string; name: string; color?: string };
  onKeep?: (id: string) => void;
  onForget?: (id: string) => void;
  limit?: number;
}
