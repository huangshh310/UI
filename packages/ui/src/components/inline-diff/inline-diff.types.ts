import type { ComponentProps, Ref } from "react";

export type DiffSegment =
  { type: "equal"; text: string } | { type: "change"; remove: string; insert: string };

export interface InlineDiffHandle {
  highlight(index: number | null): void;
  accept(index: number): void;
  reject(index: number): void;
  acceptAll(): void;
  rejectAll(): void;
  undo(): void;
  reset(): void;
}

export interface InlineDiffProps extends Omit<
  ComponentProps<"div">,
  "children" | "ref" | "onChange"
> {
  original?: string;
  suggested?: string;
  changes?: readonly DiffSegment[];
  label?: string;
  surface?: "clean" | "classic";
  onChange?: (text: string) => void;
  onDone?: (text: string) => void;
  ref?: Ref<InlineDiffHandle>;
}
