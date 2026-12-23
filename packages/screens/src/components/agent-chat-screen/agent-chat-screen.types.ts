import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

export type AgentChatRole = "user" | "orchestrator" | "agent";
export type AgentWorkerStatus = "idle" | "running" | "waiting" | "done" | "error";
export type AgentBriefFieldType = "text" | "textarea" | "select" | "tags";
export type AgentBriefValue = string | readonly string[];
export type AgentBriefValues = Record<string, AgentBriefValue>;

export interface AgentChatMessage {
  id: string;
  role: AgentChatRole;
  sender: string;
  content: string;
  timestamp: string;
  agentRole?: string;
  stepTag?: string;
  artifacts?: readonly string[];
}

export interface AgentWorkerItem {
  id: string;
  name: string;
  role: string;
  status: AgentWorkerStatus;
  currentStep: string;
  progress: number;
  updatedAt?: string;
  summary?: string;
}

export interface AgentBriefOption {
  value: string;
  label: string;
}

export interface AgentBriefField {
  id: string;
  label: string;
  type: AgentBriefFieldType;
  value: AgentBriefValue;
  placeholder?: string;
  required?: boolean;
  options?: readonly AgentBriefOption[];
  helperText?: string;
}

export interface AgentBriefConfig {
  title?: string;
  subtitle?: string;
  fields: readonly AgentBriefField[];
}

export interface AgentChatScreenData {
  sessionTitle?: string;
  orchestratorName?: string;
  orchestratorStatus?: AgentWorkerStatus;
  messages?: readonly AgentChatMessage[];
  quickReplies?: readonly string[];
  subagents?: readonly AgentWorkerItem[];
  brief?: AgentBriefConfig;
}

export interface AgentChatScreenLabels extends DataStateLabels {
  chatPanelLabel: string;
  messagesRegionLabel: string;
  composerInputLabel: string;
  composerPlaceholder: string;
  sendMessageAction: string;
  quickRepliesLabel: string;
  userSenderLabel: string;
  justNowLabel: string;
  subagentsTitle: string;
  subagentsSummary: (running: string, total: string) => string;
  subagentsEmpty: string;
  briefDefaultTitle: string;
  briefSubmitAction: string;
  briefResetAction: string;
  briefDirtyBadge: string;
  briefSyncedBadge: string;
  briefRequiredError: (fieldLabel: string) => string;
  addTagPlaceholder: string;
  addTagAction: string;
  removeTagLabel: (tag: string) => string;
  statusLabels: Record<AgentWorkerStatus, string>;
}

export interface AgentChatScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  draft?: string;
  defaultDraft?: string;
  onDraftChange?: (value: string) => void;
  selectedAgentId?: string;
  defaultSelectedAgentId?: string;
  onSelectAgent?: (agent: AgentWorkerItem) => void;
  briefValues?: AgentBriefValues;
  defaultBriefValues?: AgentBriefValues;
  onBriefChange?: (values: AgentBriefValues, fieldId: string) => void;
  onSubmitBrief?: (values: AgentBriefValues) => void;
  onResetBrief?: (values: AgentBriefValues) => void;
  onSendMessage?: (content: string) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<AgentChatScreenLabels>;
}

export type AgentChatScreenProps<TSource = AgentChatScreenData> = AgentChatScreenBaseProps &
  DataSourceProps<AgentChatScreenData, TSource>;
