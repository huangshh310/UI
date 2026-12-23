import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

export type OnboardingStepId = "workspace" | "tools" | "members" | "agent";

export interface OnboardingStepItem {
  id: OnboardingStepId;
  title: string;
  description?: string;
  completed?: boolean;
}

export interface OnboardingChecklistItem {
  id: string;
  stepId: OnboardingStepId;
  label: string;
  completed?: boolean;
}

export interface OnboardingTeamSizeOption {
  id: string;
  label: string;
  hint?: string;
}

export interface OnboardingWorkspaceDraft {
  name: string;
  teamSize: string;
  domain?: string;
}

export interface OnboardingToolItem {
  id: string;
  name: string;
  category?: string;
  description: string;
  monogram?: string;
  enabled: boolean;
  recommended?: boolean;
}

export interface OnboardingInvitedMember {
  id: string;
  email: string;
  role: string;
  status?: "pending" | "sent";
}

export interface OnboardingAgentRoleOption {
  id: string;
  label: string;
  description?: string;
}

export interface OnboardingAgentDraft {
  name: string;
  role: string;
  instructions?: string;
}

export interface OnboardingCompletionSummary {
  workspace: OnboardingWorkspaceDraft;
  enabledToolIds: string[];
  invitedMembers: OnboardingInvitedMember[];
  agent: OnboardingAgentDraft;
  completedSteps: OnboardingStepId[];
}

export interface OnboardingScreenData {
  title?: string;
  subtitle?: string;
  steps?: readonly OnboardingStepItem[];
  checklist?: readonly OnboardingChecklistItem[];
  workspace?: Partial<OnboardingWorkspaceDraft>;
  teamSizes?: readonly OnboardingTeamSizeOption[];
  tools?: readonly OnboardingToolItem[];
  members?: readonly OnboardingInvitedMember[];
  memberRoles?: readonly string[];
  agent?: Partial<OnboardingAgentDraft>;
  agentRoles?: readonly OnboardingAgentRoleOption[];
}

export interface OnboardingScreenLabels extends DataStateLabels {
  defaultTitle: string;
  stepsNavLabel: string;
  checklistHeading: string;
  checklistProgress: (completed: string, total: string) => string;
  stepCounter: (current: string, total: string) => string;
  stepWorkspaceTitle: string;
  stepToolsTitle: string;
  stepMembersTitle: string;
  stepAgentTitle: string;
  workspaceHeading: string;
  workspaceDescription: string;
  workspaceNameLabel: string;
  workspaceNamePlaceholder: string;
  workspaceDomainLabel: string;
  workspaceDomainPlaceholder: string;
  teamSizeLabel: string;
  workspaceNameError: string;
  saveWorkspaceAction: string;
  toolsHeading: string;
  toolsDescription: string;
  toolsEnabledSummary: (enabled: string, total: string) => string;
  toolRecommendedBadge: string;
  toolEnabledLabel: string;
  toolDisabledLabel: string;
  membersHeading: string;
  membersDescription: string;
  memberEmailLabel: string;
  memberEmailPlaceholder: string;
  memberRoleLabel: string;
  inviteMemberAction: string;
  memberEmailError: string;
  memberDuplicateError: string;
  memberPendingBadge: string;
  memberSentBadge: string;
  membersEmptyHint: string;
  removeMemberLabel: (email: string) => string;
  agentHeading: string;
  agentDescription: string;
  agentNameLabel: string;
  agentNamePlaceholder: string;
  agentRoleLabel: string;
  agentInstructionsLabel: string;
  agentInstructionsPlaceholder: string;
  agentNameError: string;
  createAgentAction: string;
  agentCreatedBadge: string;
  prevStepAction: string;
  nextStepAction: string;
  skipStepAction?: string;
  finishOnboardingAction: string;
}

export interface OnboardingScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  activeStep?: OnboardingStepId;
  defaultActiveStep?: OnboardingStepId;
  onStepChange?: (stepId: OnboardingStepId) => void;
  completedSteps?: readonly OnboardingStepId[];
  defaultCompletedSteps?: readonly OnboardingStepId[];
  onSaveWorkspace?: (workspace: OnboardingWorkspaceDraft) => void;
  onToggleTool?: (toolId: string, enabled: boolean, tool: OnboardingToolItem) => void;
  onInviteMember?: (member: OnboardingInvitedMember) => void;
  onRemoveMember?: (memberId: string) => void;
  onCreateAgent?: (agent: OnboardingAgentDraft) => void;
  onFinishOnboarding?: (summary: OnboardingCompletionSummary) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<OnboardingScreenLabels>;
}

export type OnboardingScreenProps<TSource = OnboardingScreenData> = OnboardingScreenBaseProps &
  DataSourceProps<OnboardingScreenData, TSource>;
