import type { ComponentProps, ReactNode } from "react";

export interface SeqParticipant {
  id: string;
  name: string;
  kind?: "person" | "agent" | "tool";
  logo?: ReactNode;
  color?: string;
  model?: string;
  description?: string;
}

export interface SeqMessage {
  id: string;
  from: string;
  to: string;
  label: string;
  kind?: "call" | "reply";
  replyTo?: string;
  status?: "failed" | "waiting";
  at?: number;
  frame?: string;
  detail?: string;
}

export interface AgentSequenceProps extends Omit<ComponentProps<"div">, "children" | "onSelect"> {
  participants: readonly SeqParticipant[];
  messages: readonly SeqMessage[];
  running?: boolean;
  times?: boolean;
  onSelect?: (message: SeqMessage | null) => void;
  formatTime?: (ms: number) => string;
}
