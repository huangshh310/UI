import type { ComponentProps, ReactNode } from "react";

export interface CursorAgent {
  id: string;
  name: string;
  color?: string;
  avatar?: ReactNode;
  tint?: string;
  cost?: number;
}
export interface DocBlock {
  id: string;
  kind?: "title" | "heading" | "paragraph" | "item" | "code" | "image" | "table";
  text?: string;
  rows?: readonly (readonly DocBlock[])[];
  tone?: "success" | "warning" | "info" | "neutral" | "destructive";
  src?: string;
  loading?: boolean;
  alt?: string;
  width?: number;
  ratio?: number;
  float?: "left" | "right";
}
export interface AgentCursor {
  block: string;
  at?: number;
  in?: string;
  select?: number;
  point?: "center" | "top-left" | "top-right" | "bottom-left" | "bottom-right";
  doing?: string;
  typing?: boolean;
}
export interface DocSuggestion {
  id: string;
  agent: string;
  block: string;
  at: number;
  remove?: number;
  insert?: string;
  note?: string;
}
export interface DocComment {
  id: string;
  agent: string;
  block: string;
  at?: number;
  x?: number;
  y?: number;
  text: string;
  open?: boolean;
}
export interface AgentCursorsProps extends Omit<ComponentProps<"div">, "children" | "onSelect"> {
  agents: readonly CursorAgent[];
  blocks: readonly DocBlock[];
  cursors: Readonly<Record<string, AgentCursor | null>>;
  comments?: readonly DocComment[];
  onResolveComment?: (comment: DocComment) => void;
  onReply?: (comment: DocComment, text: string) => void;
  height?: number;
  tabs?: readonly { id: string; label: string }[];
  tab?: string;
  onTabChange?: (id: string) => void;
  formatCost?: (amount: number) => string;
  suggestions?: readonly DocSuggestion[];
  onAccept?: (suggestion: DocSuggestion) => void;
  onReject?: (suggestion: DocSuggestion) => void;
  onAcceptAll?: () => void;
  following?: string | null;
  onFollowingChange?: (id: string | null) => void;
}
