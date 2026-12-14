import type { ComponentProps, ReactNode } from "react";
export interface ResearchSource {
  id: string;
  title: string;
  domain: string;
  logo?: ReactNode;
  full?: boolean;
  color?: string;
  status: "queued" | "reading" | "read" | "skipped";
  quote?: string;
  mark?: string;
  sections?: readonly string[];
}
export interface ResearchSection {
  id: string;
  title: string;
  status: "queued" | "writing" | "done";
  summary?: string;
  words?: number;
  cites?: readonly string[];
  deeper?: boolean;
}
export interface DeepResearchProgressProps extends Omit<ComponentProps<"div">, "children"> {
  question: string;
  sources: readonly ResearchSource[];
  sections: readonly ResearchSection[];
  agent?: { id: string; name: string; icon?: ReactNode; model?: string; logo?: ReactNode };
  elapsed?: number;
  status?: "running" | "done" | "stopped";
  onStop?: () => void;
  onDeeper?: (id: string) => void;
  onOpen?: () => void;
  rows?: number;
}
