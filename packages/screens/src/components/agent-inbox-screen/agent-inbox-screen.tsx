"use client";

/**
 * AgentInboxScreen：单题逐项智能体决策收件箱。
 * 编排器一次只呈现当前待拍板的一个问题（支持选项单选、方案变体对比、动作批准/拒绝），
 * 顶部提供队列进度与上一题/下一题切换，支持数字键 1-4 选定与 Enter 提交自动推进，
 * 全部答完后进入清零完成态。
 */
import { cn } from "@matt-ui/utils";
import { useId, type ReactNode, type Ref } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState } from "@matt-ui/ui/data-state";
import { stripAgentInboxScreenProps } from "./agent-inbox-screen.a-model.js";
import { InboxHeaderBar } from "./agent-inbox-screen.b-header.js";
import { InboxTodoSidebar } from "./agent-inbox-screen.b-sidebar.js";
import { InboxQuestionBody } from "./agent-inbox-screen.c-question.js";
import { InboxClearedPanel, InboxDecisionFooter } from "./agent-inbox-screen.d-footer.js";
import {
  createInboxActions,
  useAgentInboxScreenState,
  useInboxKeyboardShortcuts,
  type InboxScreenActions,
  type InboxScreenState,
} from "./agent-inbox-screen.e-state.js";
import type { AgentInboxScreenData, AgentInboxScreenProps } from "./agent-inbox-screen.types.js";
import {
  agentInboxScreenRootVariants,
  inboxScrollAreaClass,
} from "./agent-inbox-screen.variants.js";

const assignInboxRef = (
  externalRef: Ref<HTMLDivElement> | undefined,
  node: HTMLDivElement | null,
) => {
  if (typeof externalRef === "function") {
    externalRef(node);
    return;
  }
  if (externalRef && typeof externalRef === "object") {
    externalRef.current = node;
  }
};

const InboxMainPane = ({
  uid,
  state,
  actions,
}: {
  uid: string;
  state: InboxScreenState;
  actions: InboxScreenActions;
}) => (
  <section
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    aria-label={`${state.labels.workspaceRegionLabel} (${uid})`}
    className={inboxScrollAreaClass}
  >
    {state.cleared ? (
      <InboxClearedPanel
        items={state.model.items}
        submissions={state.submissions}
        labels={state.labels}
        onReset={actions.resetQueue}
      />
    ) : (
      state.currentItem && (
        <div className="mx-auto w-full max-w-[680px] px-6 py-6">
          <InboxQuestionBody
            item={state.currentItem}
            selectionId={state.selectionId}
            submittedLabel={state.submissions[state.currentItem.id]?.selectionLabel}
            isSkipped={state.skippedIds.includes(state.currentItem.id)}
            labels={state.labels}
            onSelectOption={actions.selectOption}
          />
        </div>
      )
    )}
  </section>
);

interface InboxWorkspaceProps {
  uid: string;
  state: InboxScreenState;
  actions: InboxScreenActions;
  formatValue?: (value: number) => string;
}

const InboxRightColumn = ({ uid, state, actions }: Omit<InboxWorkspaceProps, "formatValue">) => (
  <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-card">
    <InboxMainPane uid={uid} state={state} actions={actions} />
    {!state.cleared && state.currentItem && (
      <InboxDecisionFooter
        note={state.note}
        canSubmit={Boolean(state.selectionId)}
        labels={state.labels}
        onNoteChange={actions.changeNote}
        onSkip={actions.skipCurrent}
        onSubmit={actions.submitCurrent}
      />
    )}
  </div>
);

const InboxWorkspace = ({ uid, state, actions, formatValue }: InboxWorkspaceProps) => (
  <>
    <InboxHeaderBar
      navLabel={`${state.labels.queueNavLabel} (${uid})`}
      title={state.model.title}
      subtitle={state.model.subtitle}
      orchestratorName={state.model.orchestratorName}
      items={state.model.items}
      activeIndex={state.activeIndex}
      submissions={state.submissions}
      skippedIds={state.skippedIds}
      cleared={state.cleared}
      labels={state.labels}
      formatValue={formatValue}
      onSelectIndex={actions.selectIndex}
      onPrevious={() => actions.selectIndex(state.activeIndex - 1)}
      onNext={() => actions.selectIndex(state.activeIndex + 1)}
    />
    <div className="flex min-h-0 flex-1 overflow-hidden">
      <InboxTodoSidebar
        items={state.model.items}
        activeIndex={state.activeIndex}
        submissions={state.submissions}
        skippedIds={state.skippedIds}
        cleared={state.cleared}
        labels={state.labels}
        formatValue={formatValue}
        onSelectIndex={actions.selectIndex}
      />
      <InboxRightColumn uid={uid} state={state} actions={actions} />
    </div>
  </>
);

const wrapInboxShell = <TSource,>(props: AgentInboxScreenProps<TSource>, content: ReactNode) =>
  props.shell ? (
    <AppShell
      frame={props.shell}
      data={props.shellData}
      showWorkspace={false}
      header={false}
      className={props.className}
      style={props.style}
    >
      {content}
    </AppShell>
  ) : (
    content
  );

export const AgentInboxScreen = <TSource = AgentInboxScreenData,>(
  props: AgentInboxScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useAgentInboxScreenState(props);
  const actions = createInboxActions(state, props);
  const shortcutRef = useInboxKeyboardShortcuts(state, actions);
  const isEmbedded = Boolean(props.shell);
  const { ref: externalRef, ...domProps } = stripAgentInboxScreenProps(props);

  const content = (
    <div
      {...domProps}
      ref={(node) => {
        shortcutRef.current = node;
        assignInboxRef(externalRef, node);
      }}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      data-slot="agent-inbox-screen"
      data-cleared={state.cleared ? "true" : "false"}
      className={cn(
        agentInboxScreenRootVariants({ embedded: isEmbedded }),
        isEmbedded ? undefined : props.className,
      )}
      style={isEmbedded ? undefined : props.style}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        className="flex min-h-0 flex-1 flex-col"
      >
        <InboxWorkspace uid={uid} state={state} actions={actions} formatValue={props.formatValue} />
      </DataState>
    </div>
  );

  return wrapInboxShell(props, content);
};
