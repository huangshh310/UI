import type { ComponentProps, ReactNode } from "react";
export interface StreamAgent {
  id: string;
  name: string;
  model?: string;
  avatar?: ReactNode;
}
export interface StreamAttachment {
  label: string;
  kind?: "file" | "folder" | "table" | "link" | "tool" | "image" | "code" | "document";
  preview?: ReactNode;
  meta?: string;
}
export interface StreamDetails {
  facts?: readonly { label: string; value: ReactNode }[];
  items?: readonly { label: string; detail?: string; icon?: ReactNode }[];
}
export interface StreamMessage {
  id: string;
  from: string;
  to: string;
  kind: "ask" | "reply" | "handoff" | "share" | "question" | "spawn";
  text: string;
  at?: string;
  replyTo?: string;
  typing?: boolean;
  attachments?: readonly StreamAttachment[];
  details?: StreamDetails;
}
export interface StreamSend {
  text: string;
  to: string[];
  replyTo?: string;
}
export interface CollaborationStreamProps extends Omit<ComponentProps<"div">, "children"> {
  agents: readonly StreamAgent[];
  messages: readonly StreamMessage[];
  task?: string;
  live?: boolean;
  selected?: string | null;
  onSelectedChange?: (id: string | null) => void;
  focusAgent?: string | null;
  onFocusAgentChange?: (id: string | null) => void;
  onSend?: (value: StreamSend) => void;
  placeholder?: string;
  logos?: Readonly<Record<string, ReactNode>>;
  maxHeight?: number;
}
