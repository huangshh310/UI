import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode, RefObject } from "react";

export type AiAnswerSurface = "clean" | "classic";

export type AiAnswerPhase = "reading" | "writing" | "done" | "stopped";

export type AiAnswerFeedback = "up" | "down";

export type AiAnswerSourceKind = "doc" | "chat" | "wiki" | "transit" | "stay" | "venue" | "web";

export interface AiAnswerSource {
  id: string;
  title: string;
  site: string;
  url?: string;
  snippet?: string;
  kind?: AiAnswerSourceKind;
  icon?: ReactNode;
}

export interface AiAnswerData {
  question: string;
  answer: string;
  sources?: readonly AiAnswerSource[];
  followUps?: readonly string[];
  durationText?: string;
  phase?: AiAnswerPhase;
}

export interface AiAnswerLabels extends DataStateLabels {
  sourcesHeading: string;
  moreLabel: string;
  phaseReading: (count: number) => string;
  phaseWriting: string;
  phaseDone: string;
  phaseStopped: string;
  followUpsHeading: string;
  stop: string;
  copy: string;
  copied: string;
  regenerate: string;
  helpful: string;
  notHelpful: string;
  thanksFeedback: string;
  stoppedStatus: string;
  defaultDuration: string;
  citationMoreAria: (count: number) => string;
  citationChipAria: (site: string, indices: readonly number[]) => string;
  sourceCardAria: (index: number, site: string, title: string) => string;
  sourcePopoverLabel: string;
  feedbackPrompt: string;
}

export interface AiAnswerBaseProps
  extends Omit<ComponentProps<"div">, "children" | "onCopy">, DataStatusProps {
  surface?: AiAnswerSurface;
  framed?: boolean;
  streaming?: boolean;
  animate?: boolean;
  speed?: number;
  onFollowUp?: (question: string) => void;
  onRegenerate?: () => void;
  onStop?: () => void;
  onFeedback?: (rating: AiAnswerFeedback, reason?: string) => void;
  onCopy?: (text: string) => void;
  feedbackReasons?: readonly string[];
  labels?: Partial<AiAnswerLabels>;
}

export type AiAnswerProps<TSource = AiAnswerData> = AiAnswerBaseProps &
  DataSourceProps<AiAnswerData, TSource>;

export interface AiAnswerTextToken {
  text: string;
  wordIndex: number;
}

export type AiAnswerInlineNode =
  | {
      type: "text";
      bold: boolean;
      tokens: readonly AiAnswerTextToken[];
      startWord: number;
      endWord: number;
    }
  | {
      type: "cite";
      indices: readonly number[];
      wordIndex: number;
    };

export interface AiAnswerListItem {
  nodes: readonly AiAnswerInlineNode[];
  startWord: number;
  endWord: number;
}

export type AiAnswerBlock =
  | {
      type: "paragraph";
      nodes: readonly AiAnswerInlineNode[];
      startWord: number;
      endWord: number;
    }
  | {
      type: "list";
      items: readonly AiAnswerListItem[];
      startWord: number;
      endWord: number;
    };

export interface ParsedAiAnswer {
  blocks: readonly AiAnswerBlock[];
  totalWords: number;
  plainText: string;
}

export interface SourcesRowProps {
  sources: readonly AiAnswerSource[];
  litIndices: ReadonlySet<number>;
  labels: AiAnswerLabels;
  onHighlightChange: (indices: readonly number[]) => void;
}

export interface AnswerBodyProps {
  parsed: ParsedAiAnswer;
  sources: readonly AiAnswerSource[];
  visibleWords: number;
  isStreaming: boolean;
  animateWords: boolean;
  litIndices: ReadonlySet<number>;
  labels: AiAnswerLabels;
  onHighlightChange: (indices: readonly number[]) => void;
}

export interface AnswerFooterProps {
  phase: AiAnswerPhase;
  durationText?: string;
  plainText: string;
  feedbackReasons: readonly string[];
  labels: AiAnswerLabels;
  reducedMotion: boolean;
  onStop: () => void;
  onRegenerate?: () => void;
  onFeedback?: (rating: AiAnswerFeedback, reason?: string) => void;
  onCopy?: (text: string) => void;
}

export interface AnswerFollowUpsProps {
  followUps: readonly string[];
  labels: AiAnswerLabels;
  onFollowUp?: (question: string) => void;
}

export interface ResolvedCitation {
  index: number;
  source: AiAnswerSource;
}

export interface CitationChipProps {
  indices: readonly number[];
  sources: readonly AiAnswerSource[];
  litIndices: ReadonlySet<number>;
  labels: AiAnswerLabels;
  onHighlightChange: (indices: readonly number[]) => void;
}

export interface CitationChipButtonProps {
  chipRef: RefObject<HTMLButtonElement | null>;
  indices: readonly number[];
  chipText: string;
  ariaLabel: string;
  open: boolean;
  isLit: boolean;
  onOpen: () => void;
  onClose: () => void;
}

export interface StreamSnapshot {
  key: string;
  phase: AiAnswerPhase;
  shown: number;
}

export interface StreamOptions {
  data: AiAnswerData;
  totalWords: number;
  streaming: boolean;
  animate: boolean;
  speed: number;
  reducedMotion: boolean;
}

export interface AnswerCardContentProps {
  data: AiAnswerData;
  surface: AiAnswerSurface;
  framed: boolean;
  streaming: boolean;
  animate: boolean;
  speed: number;
  reducedMotion: boolean;
  labels: AiAnswerLabels;
  feedbackReasons: readonly string[];
  onFollowUp?: (question: string) => void;
  onRegenerate?: () => void;
  onStop?: () => void;
  onFeedback?: AiAnswerBaseProps["onFeedback"];
  onCopy?: AiAnswerBaseProps["onCopy"];
}
