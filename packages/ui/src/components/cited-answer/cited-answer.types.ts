import type { ComponentProps, ReactNode } from "react";

export interface CitedSource {
  id: string;
  site: string;
  title: string;
  url?: string;
  date?: string;
  quote?: string;
  highlight?: readonly string[];
  icon?: ReactNode;
}

export interface CitedSegment {
  text: string;
  cite?: readonly string[];
  paragraph?: boolean;
}

export interface CitedAnswerProps extends Omit<ComponentProps<"div">, "children"> {
  segments: readonly CitedSegment[];
  sources: readonly CitedSource[];
  pagesRead?: number;
  defaultOpen?: string;
  onOpenSource?: (source: CitedSource) => void;
  onPreviewChange?: (id: string | null) => void;
  action?: { label: string; onClick: () => void };
}
