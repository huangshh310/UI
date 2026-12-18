import type { ComponentProps, ReactNode } from "react";

export type ModelPickerEffort = "low" | "medium" | "high";

export type ModelPickerSurface = "clean" | "classic";

export type ModelPickerAlign = "start" | "end";

export type ModelPickerSide = "bottom" | "top";

export type ModelPickerGroupLayout = "tabs" | "sections";

export interface PickerGroup {
  id: string;
  label: string;
  icon?: ReactNode;
  meta?: string;
}

export interface PickerModel {
  id: string;
  name: string;
  description?: string;
  icon?: ReactNode;
  group?: string;
  groupLabel?: string;
  badge?: string;
  speed?: number;
  quality?: number;
  cost?: number;
  latencyMs?: number;
  pricePerM?: number;
}

export interface ModelPickerProps extends Omit<ComponentProps<"div">, "onChange" | "defaultValue"> {
  models: readonly PickerModel[];
  groups?: readonly PickerGroup[];
  groupLayout?: ModelPickerGroupLayout;
  showAllGroup?: boolean;
  activeGroup?: string;
  defaultActiveGroup?: string;
  onActiveGroupChange?: (groupId: string) => void;
  showGroupInTrigger?: boolean;
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  thinking?: boolean;
  defaultThinking?: boolean;
  onThinkingChange?: (on: boolean) => void;
  effort?: ModelPickerEffort;
  defaultEffort?: ModelPickerEffort;
  onEffortChange?: (effort: ModelPickerEffort) => void;
  webSearch?: boolean;
  defaultWebSearch?: boolean;
  onWebSearchChange?: (on: boolean) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  showThinking?: boolean;
  showWebSearch?: boolean;
  surface?: ModelPickerSurface;
  align?: ModelPickerAlign;
  side?: ModelPickerSide;
  currencySymbol?: string;
  disabled?: boolean;
}
