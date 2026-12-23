import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

export type AgentMemoryScope = "workspace" | "personal" | "project" | "domain";
export type AgentMemoryScopeFilter = AgentMemoryScope | "all";
export type AgentMemoryKind = "preference" | "fact" | "rule";

export interface AgentPendingMemoryItem {
  id: string;
  content: string;
  scope: AgentMemoryScope;
  kind?: AgentMemoryKind;
  sourceConversation: string;
  extractedAt: string;
  confidencePercent?: number;
  rationale?: string;
}

export interface AgentActiveMemoryItem {
  id: string;
  content: string;
  scope: AgentMemoryScope;
  kind?: AgentMemoryKind;
  source: string;
  lastUsedAt: string;
  usageCount?: number;
  createdAt?: string;
}

export interface AgentMemoryDraft {
  content: string;
  scope: AgentMemoryScope;
  kind: AgentMemoryKind;
  source?: string;
}

export interface AgentMemoryScreenData {
  title?: string;
  subtitle?: string;
  workspaceName?: string;
  pendingMemories: readonly AgentPendingMemoryItem[];
  memories: readonly AgentActiveMemoryItem[];
}

export interface AgentMemoryScreenLabels extends DataStateLabels {
  defaultTitle: string;
  defaultSubtitle: string;
  pendingHeading: string;
  pendingSubtitle: string;
  pendingCountBadge: (count: string) => string;
  activeCountBadge: (count: string) => string;
  approveMemory: string;
  dismissMemory: string;
  approveMemoryAriaLabel: (content: string) => string;
  dismissMemoryAriaLabel: (content: string) => string;
  sourceConversationPrefix: string;
  confidenceLabel: (percent: string) => string;
  searchLabel: string;
  searchPlaceholder: string;
  scopeFilterLegend: string;
  scopeAll: string;
  scopeWorkspace: string;
  scopePersonal: string;
  scopeProject: string;
  scopeDomain: string;
  kindPreference: string;
  kindFact: string;
  kindRule: string;
  addMemoryAction: string;
  deleteMemoryAction: string;
  deleteMemoryAriaLabel: (content: string) => string;
  sourceLabel: string;
  lastUsedLabel: string;
  usageCountLabel: (count: string) => string;
  groupCountLabel: (count: string) => string;
  noMatchingMemories: string;
  dialogTitle: string;
  dialogSubtitle: string;
  dialogScopeLabel: string;
  dialogKindLabel: string;
  dialogContentLabel: string;
  dialogContentPlaceholder: string;
  dialogSourceLabel: string;
  dialogSourcePlaceholder: string;
  dialogDefaultSource: string;
  dialogCancel: string;
  dialogSubmit: string;
  manualCreatedJustNow: string;
}

export interface AgentMemoryScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  searchQuery?: string;
  defaultSearchQuery?: string;
  activeScope?: AgentMemoryScopeFilter;
  defaultActiveScope?: AgentMemoryScopeFilter;
  onSearchChange?: (query: string) => void;
  onScopeChange?: (scope: AgentMemoryScopeFilter) => void;
  onApproveMemory?: (memory: AgentPendingMemoryItem) => void;
  onDismissMemory?: (memory: AgentPendingMemoryItem) => void;
  onAddMemory?: (draft: AgentMemoryDraft) => void;
  onDeleteMemory?: (memory: AgentActiveMemoryItem) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<AgentMemoryScreenLabels>;
}

export type AgentMemoryScreenProps<TSource = AgentMemoryScreenData> = AgentMemoryScreenBaseProps &
  DataSourceProps<AgentMemoryScreenData, TSource>;
