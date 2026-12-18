import type { ComponentProps } from "react";

export interface MemoryPanelItem {
  id: string;
  text: string;
  category: string;
  source?: string;
  date?: string;
  paused?: boolean;
}

export interface MemoryPanelProps extends Omit<
  ComponentProps<"fieldset">,
  "children" | "onChange" | "onPause" | "title"
> {
  memories: readonly MemoryPanelItem[];
  onChange?: (memories: MemoryPanelItem[]) => void;
  onAdd?: (memory: MemoryPanelItem) => void;
  onEdit?: (id: string, text: string) => void;
  onPause?: (id: string, paused: boolean) => void;
  onForget?: (id: string) => void;
  onRestore?: (memory: MemoryPanelItem) => void;
  enabled?: boolean;
  defaultEnabled?: boolean;
  onEnabledChange?: (enabled: boolean) => void;
  categories?: readonly string[];
  title?: string;
  maxHeight?: number;
  undoFor?: number;
  addedSource?: string;
  action?: { label: string; onClick: () => void };
}
