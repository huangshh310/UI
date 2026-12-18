import type { ComponentProps, ReactNode } from "react";

export interface MemoryAgent {
  id: string;
  name: string;
  subtitle?: string;
  logo?: ReactNode;
}

export interface MemoryArtifact {
  name: string;
  kind?: string;
  logo?: ReactNode;
  href?: string;
}

export interface Memory {
  id: string;
  text: string;
  source?: string;
  tag?: string;
  artifact?: MemoryArtifact;
  via?: string;
  replaces?: string;
  outdated?: boolean;
  related?: readonly string[];
  learned?: number;
  uses?: number;
  disabled?: boolean;
}

export interface MemoryTool {
  id: string;
  name: string;
  logo?: ReactNode;
  access?: string;
  scope?: string;
  note?: string;
  used?: number;
  calls?: number;
  disabled?: boolean;
}

export interface MemoryGraphProps extends Omit<
  ComponentProps<"section">,
  "onSelect" | "onToggle" | "children"
> {
  agent: MemoryAgent;
  memories: readonly Memory[];
  tools: readonly MemoryTool[];
  using?: readonly string[];
  recalling?: readonly string[];
  title?: string;
  now?: number;
  formatDate?: (ms: number) => string;
  catalog?: readonly MemoryTool[];
  onSelect?: (memory: Memory | null) => void;
  onToggle?: (kind: "memory" | "tool", id: string, enabled: boolean) => void;
  onForget?: (memory: Memory) => void;
  onAddTool?: (tool: MemoryTool) => void;
  onAddFiles?: (files: File[]) => void;
}
