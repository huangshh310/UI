import { useCallback, useMemo, useState } from "react";
import { resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  buildInitialAgentDraft,
  buildInitialCompletedSteps,
  buildInitialWorkspaceDraft,
  DEFAULT_ONBOARDING_LABELS,
  DEFAULT_ONBOARDING_MEMBER_ROLES,
  isOnboardingDataEmpty,
  isValidOnboardingEmail,
  resolveOnboardingAgentRoles,
  resolveOnboardingChecklist,
  resolveOnboardingSteps,
  resolveOnboardingTeamSizes,
  useOnboardingControlledState,
} from "./onboarding-screen.a-model.js";
import type {
  OnboardingAgentDraft,
  OnboardingInvitedMember,
  OnboardingScreenData,
  OnboardingScreenLabels,
  OnboardingScreenProps,
  OnboardingStepId,
  OnboardingToolItem,
  OnboardingWorkspaceDraft,
} from "./onboarding-screen.types.js";

const useOnboardingWorkspaceSlice = <TSource>(
  model: OnboardingScreenData,
  labels: OnboardingScreenLabels,
  props: OnboardingScreenProps<TSource>,
  markCompleted: (stepId: OnboardingStepId) => void,
  setActiveStep: (stepId: OnboardingStepId) => void,
) => {
  const [workspaceDraft, setWorkspaceDraft] = useState<OnboardingWorkspaceDraft>(() =>
    buildInitialWorkspaceDraft(model),
  );
  const [workspaceError, setWorkspaceError] = useState("");
  const handleSaveWorkspace = useCallback(() => {
    const trimmedName = workspaceDraft.name.trim();
    if (!trimmedName) {
      setWorkspaceError(labels.workspaceNameError);
      return;
    }
    setWorkspaceError("");
    const cleaned: OnboardingWorkspaceDraft = {
      name: trimmedName,
      teamSize: workspaceDraft.teamSize,
      domain: workspaceDraft.domain?.trim() || undefined,
    };
    markCompleted("workspace");
    props.onSaveWorkspace?.(cleaned);
    setActiveStep("tools");
  }, [labels.workspaceNameError, markCompleted, props, setActiveStep, workspaceDraft]);

  return {
    workspaceDraft,
    setWorkspaceDraft,
    workspaceError,
    setWorkspaceError,
    teamSizes: resolveOnboardingTeamSizes(model),
    handleSaveWorkspace,
  };
};

const useOnboardingToolsSlice = <TSource>(
  model: OnboardingScreenData,
  props: OnboardingScreenProps<TSource>,
  markCompleted: (stepId: OnboardingStepId) => void,
) => {
  const [toolOverrides, setToolOverrides] = useState<Readonly<Record<string, boolean>>>(() =>
    Object.create(null),
  );
  const resolvedTools = useMemo(
    () =>
      (model.tools ?? []).map((tool) =>
        Object.hasOwn(toolOverrides, tool.id)
          ? { ...tool, enabled: toolOverrides[tool.id]! }
          : tool,
      ),
    [model.tools, toolOverrides],
  );
  const handleToggleTool = useCallback(
    (tool: OnboardingToolItem) => {
      const nextEnabled = !tool.enabled;
      setToolOverrides((prev) =>
        Object.assign(Object.create(null), prev, { [tool.id]: nextEnabled }),
      );
      if (nextEnabled) markCompleted("tools");
      props.onToggleTool?.(tool.id, nextEnabled, { ...tool, enabled: nextEnabled });
    },
    [markCompleted, props],
  );
  return { resolvedTools, handleToggleTool };
};

const buildInvitedMember = (
  rawEmail: string,
  role: string,
  members: readonly OnboardingInvitedMember[],
  labels: OnboardingScreenLabels,
): { error?: string; member?: OnboardingInvitedMember } => {
  const email = rawEmail.trim().toLowerCase();
  if (!isValidOnboardingEmail(email)) return { error: labels.memberEmailError };
  if (members.some((item) => item.email.toLowerCase() === email)) {
    return { error: labels.memberDuplicateError };
  }
  return {
    member: { id: `invite-${Date.now()}-${members.length + 1}`, email, role, status: "sent" },
  };
};

const useOnboardingMembersSlice = <TSource>(
  model: OnboardingScreenData,
  labels: OnboardingScreenLabels,
  props: OnboardingScreenProps<TSource>,
  markCompleted: (stepId: OnboardingStepId) => void,
) => {
  const memberRoles =
    model.memberRoles && model.memberRoles.length > 0
      ? model.memberRoles
      : DEFAULT_ONBOARDING_MEMBER_ROLES;
  const [members, setMembers] = useState<readonly OnboardingInvitedMember[]>(
    () => model.members ?? [],
  );
  const [memberEmail, setMemberEmail] = useState("");
  const [memberRole, setMemberRole] = useState(() => memberRoles[0] ?? "成员");
  const [memberError, setMemberError] = useState("");
  const handleInviteMember = useCallback(() => {
    const result = buildInvitedMember(memberEmail, memberRole, members, labels);
    if (result.error || !result.member) {
      setMemberError(result.error ?? labels.memberEmailError);
      return;
    }
    setMemberError("");
    setMembers((prev) => [...prev, result.member!]);
    setMemberEmail("");
    markCompleted("members");
    props.onInviteMember?.(result.member);
  }, [labels, markCompleted, memberEmail, memberRole, members, props]);
  const handleRemoveMember = useCallback(
    (memberId: string) => {
      setMembers((prev) => prev.filter((item) => item.id !== memberId));
      props.onRemoveMember?.(memberId);
    },
    [props],
  );
  return {
    members,
    memberRoles,
    memberEmail,
    setMemberEmail,
    memberRole,
    setMemberRole,
    memberError,
    setMemberError,
    handleInviteMember,
    handleRemoveMember,
  };
};

const useOnboardingAgentSlice = <TSource>(
  model: OnboardingScreenData,
  labels: OnboardingScreenLabels,
  props: OnboardingScreenProps<TSource>,
  completedStepSet: ReadonlySet<OnboardingStepId>,
  markCompleted: (stepId: OnboardingStepId) => void,
) => {
  const [agentDraft, setAgentDraft] = useState<OnboardingAgentDraft>(() =>
    buildInitialAgentDraft(model),
  );
  const [agentCreated, setAgentCreated] = useState(() => completedStepSet.has("agent"));
  const [agentError, setAgentError] = useState("");
  const handleCreateAgent = useCallback(() => {
    const trimmedName = agentDraft.name.trim();
    if (!trimmedName) {
      setAgentError(labels.agentNameError);
      return;
    }
    setAgentError("");
    const cleaned: OnboardingAgentDraft = {
      name: trimmedName,
      role: agentDraft.role.trim(),
      instructions: agentDraft.instructions?.trim() || undefined,
    };
    setAgentCreated(true);
    markCompleted("agent");
    props.onCreateAgent?.(cleaned);
  }, [agentDraft, labels.agentNameError, markCompleted, props]);

  return {
    agentDraft,
    setAgentDraft,
    agentRoles: resolveOnboardingAgentRoles(model),
    agentCreated,
    agentError,
    setAgentError,
    handleCreateAgent,
  };
};

const useOnboardingStepTracking = <TSource>(
  model: OnboardingScreenData,
  labels: OnboardingScreenLabels,
  props: OnboardingScreenProps<TSource>,
) => {
  const steps = useMemo(() => resolveOnboardingSteps(model.steps, labels), [model.steps, labels]);
  const checklist = useMemo(
    () => resolveOnboardingChecklist(model.checklist, steps),
    [model.checklist, steps],
  );
  const [activeStep, setActiveStep] = useOnboardingControlledState<OnboardingStepId>(
    props.activeStep,
    props.defaultActiveStep ?? "workspace",
    props.onStepChange,
  );
  const [internalCompleted, setInternalCompleted] = useState<OnboardingStepId[]>(() =>
    buildInitialCompletedSteps(model, props.defaultCompletedSteps),
  );
  const completedStepSet = useMemo(
    () => new Set<OnboardingStepId>(props.completedSteps ?? internalCompleted),
    [props.completedSteps, internalCompleted],
  );
  const markCompleted = useCallback(
    (stepId: OnboardingStepId) => {
      if (props.completedSteps !== undefined) return;
      setInternalCompleted((prev) => (prev.includes(stepId) ? prev : [...prev, stepId]));
    },
    [props.completedSteps],
  );
  return { steps, checklist, activeStep, setActiveStep, completedStepSet, markCompleted };
};

export const useOnboardingScreenState = <TSource>(props: OnboardingScreenProps<TSource>) => {
  const adapted = useAdaptedData<OnboardingScreenData, TSource>(props);
  const model = useMemo<OnboardingScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo<OnboardingScreenLabels>(
    () => ({ ...DEFAULT_ONBOARDING_LABELS, ...props.labels }),
    [props.labels],
  );
  const tr = useOnboardingStepTracking(model, labels, props);
  const ws = useOnboardingWorkspaceSlice(model, labels, props, tr.markCompleted, tr.setActiveStep);
  const tools = useOnboardingToolsSlice(model, props, tr.markCompleted);
  const mem = useOnboardingMembersSlice(model, labels, props, tr.markCompleted);
  const ag = useOnboardingAgentSlice(model, labels, props, tr.completedStepSet, tr.markCompleted);
  const handleFinish = useCallback(() => {
    props.onFinishOnboarding?.({
      workspace: ws.workspaceDraft,
      enabledToolIds: tools.resolvedTools.filter((item) => item.enabled).map((item) => item.id),
      invitedMembers: [...mem.members],
      agent: ag.agentDraft,
      completedSteps: [...tr.completedStepSet],
    });
  }, [
    ag.agentDraft,
    mem.members,
    props,
    tools.resolvedTools,
    tr.completedStepSet,
    ws.workspaceDraft,
  ]);

  return {
    model,
    labels,
    ...tr,
    ...ws,
    ...tools,
    ...mem,
    ...ag,
    handleFinish,
    resolvedStatus: resolveDataStatus(props.status, isOnboardingDataEmpty(adapted)),
  };
};
