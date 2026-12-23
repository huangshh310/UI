"use client";

/**
 * AgentInboxScreen 单题决策核心区：呈现问题元数据与三种题型（选项单选、方案变体对比、动作审批）。
 */
import { cn } from "@matt-ui/utils";
import { Check, ShieldCheck, Sparkles, XCircle } from "lucide-react";
import {
  getInboxKindLabel,
  getInboxUrgencyLabel,
  resolveApprovalOptions,
  resolveInboxInitials,
} from "./agent-inbox-screen.a-model.js";
import { InboxApprovalPreviewCard, InboxVariantOptionCard } from "./agent-inbox-screen.c-cards.js";
import type {
  AgentInboxDecisionItem,
  AgentInboxDecisionOption,
  AgentInboxScreenLabels,
} from "./agent-inbox-screen.types.js";
import {
  agentInboxKindBadgeVariants,
  agentInboxOptionCardVariants,
  agentInboxUrgencyBadgeVariants,
  inboxKeycapClass,
} from "./agent-inbox-screen.variants.js";

export interface InboxQuestionBodyProps {
  item: AgentInboxDecisionItem;
  selectionId: string;
  submittedLabel?: string;
  isSkipped: boolean;
  labels: AgentInboxScreenLabels;
  onSelectOption: (selectionId: string) => void;
}

const InboxMetaBadges = ({
  item,
  submittedLabel,
  isSkipped,
  labels,
}: Pick<InboxQuestionBodyProps, "item" | "submittedLabel" | "isSkipped" | "labels">) => (
  <div className="flex flex-wrap items-center gap-1.5">
    <span className={agentInboxKindBadgeVariants({ kind: item.kind })}>
      {getInboxKindLabel(item.kind, labels)}
    </span>
    <span className={agentInboxUrgencyBadgeVariants({ urgency: item.urgency ?? "normal" })}>
      {getInboxUrgencyLabel(item.urgency ?? "normal", labels)}
    </span>
    {submittedLabel && (
      <span className="rounded-[5px] bg-success/12 px-1.5 py-0.5 text-[11px] leading-none font-medium text-success">
        {labels.submittedTag}
      </span>
    )}
    {!submittedLabel && isSkipped && (
      <span className="rounded-[5px] bg-warning/15 px-1.5 py-0.5 text-[11px] leading-none font-medium text-warning">
        {labels.skippedTag}
      </span>
    )}
  </div>
);

const InboxQuestionMeta = (
  props: Pick<InboxQuestionBodyProps, "item" | "submittedLabel" | "isSkipped" | "labels">,
) => (
  <div className="flex flex-col gap-2.5">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary font-mono text-[11px] font-semibold text-foreground">
          {resolveInboxInitials(props.item.agentName)}
        </span>
        <div className="min-w-0">
          <span className="text-xs font-semibold text-foreground">{props.item.agentName}</span>
          {props.item.agentRole && (
            <span className="ml-1.5 text-xs text-muted-foreground">{props.item.agentRole}</span>
          )}
        </div>
        {props.item.workflowTitle && (
          <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 text-[11px] text-muted-foreground">
            {props.item.workflowTitle}
          </span>
        )}
      </div>
      <InboxMetaBadges {...props} />
    </div>
    <div>
      <h2 className="m-0 text-base font-semibold tracking-[-0.01em] text-foreground">
        {props.item.title}
      </h2>
      <p className="mt-1.5 mb-0 text-xs leading-relaxed text-muted-foreground">
        {props.item.prompt}
      </p>
    </div>
    {props.item.contextChips && props.item.contextChips.length > 0 && (
      <div className="flex flex-wrap gap-1.5">
        {props.item.contextChips.map((chip) => (
          <span
            key={chip}
            className="rounded-[5px] bg-secondary/60 px-2 py-0.5 font-mono text-[11px] text-muted-foreground tabular-nums"
          >
            {chip}
          </span>
        ))}
      </div>
    )}
  </div>
);

const InboxOptionTitleRow = ({
  option,
  labels,
}: {
  option: AgentInboxDecisionOption;
  labels: AgentInboxScreenLabels;
}) => (
  <span className="flex flex-wrap items-center gap-1.5">
    {option.tone === "approve" && (
      <ShieldCheck className="size-3.5 shrink-0 text-success" aria-hidden="true" />
    )}
    {option.tone === "reject" && (
      <XCircle className="size-3.5 shrink-0 text-destructive" aria-hidden="true" />
    )}
    <span className="text-xs font-semibold text-foreground">{option.label}</span>
    {option.recommended && (
      <span className="inline-flex items-center gap-0.5 rounded-[5px] bg-info/12 px-1.5 py-0.5 text-[10px] leading-none font-medium text-info">
        <Sparkles className="size-2.5" aria-hidden="true" />
        {labels.recommendedTag}
      </span>
    )}
  </span>
);

const InboxChoiceOptionCard = ({
  option,
  index,
  selected,
  labels,
  onSelect,
}: {
  option: AgentInboxDecisionOption;
  index: number;
  selected: boolean;
  labels: AgentInboxScreenLabels;
  onSelect: () => void;
}) => (
  <button
    type="button"
    aria-pressed={selected}
    data-inbox-option="true"
    data-option-id={option.id}
    onClick={onSelect}
    className={agentInboxOptionCardVariants({ selected, tone: option.tone ?? "default" })}
  >
    <span className={inboxKeycapClass}>{index + 1}</span>
    <span className="flex min-w-0 flex-1 flex-col gap-1">
      <InboxOptionTitleRow option={option} labels={labels} />
      {option.description && (
        <span className="text-xs leading-relaxed text-muted-foreground">{option.description}</span>
      )}
      {option.impactHint && (
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {option.impactHint}
        </span>
      )}
    </span>
    <span
      className={cn(
        "mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full transition-colors duration-(--ui-duration-fast)",
        selected
          ? option.tone === "approve"
            ? "bg-success text-success-foreground"
            : option.tone === "reject"
              ? "bg-destructive text-destructive-foreground"
              : "bg-signal text-signal-foreground"
          : "bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
      )}
    >
      {selected && <Check className="size-2.5" aria-hidden="true" />}
    </span>
  </button>
);

const InboxChoiceList = ({
  item,
  selectionId,
  labels,
  onSelectOption,
}: Pick<InboxQuestionBodyProps, "item" | "selectionId" | "labels" | "onSelectOption">) => {
  if (item.kind === "variants") {
    return (
      <div className="grid grid-cols-1 gap-2.5 @[640px]:grid-cols-2">
        {(item.variants ?? []).map((variant, idx) => (
          <InboxVariantOptionCard
            key={variant.id}
            variant={variant}
            index={idx}
            selected={selectionId === variant.id}
            labels={labels}
            onSelect={() => onSelectOption(variant.id)}
          />
        ))}
      </div>
    );
  }
  const options =
    item.kind === "approval" ? resolveApprovalOptions(item, labels) : (item.options ?? []);
  const layoutClass =
    item.kind === "approval"
      ? "grid grid-cols-1 gap-2.5 @[560px]:grid-cols-2"
      : "flex flex-col gap-2";
  return (
    <div className={layoutClass}>
      {options.map((opt, idx) => (
        <InboxChoiceOptionCard
          key={opt.id}
          option={opt}
          index={idx}
          selected={selectionId === opt.id}
          labels={labels}
          onSelect={() => onSelectOption(opt.id)}
        />
      ))}
    </div>
  );
};

export const InboxQuestionBody = (props: InboxQuestionBodyProps) => (
  <div data-slot="agent-inbox-question" data-kind={props.item.kind} className="flex flex-col gap-4">
    <InboxQuestionMeta
      item={props.item}
      submittedLabel={props.submittedLabel}
      isSkipped={props.isSkipped}
      labels={props.labels}
    />
    {props.item.kind === "approval" && (
      <InboxApprovalPreviewCard item={props.item} labels={props.labels} />
    )}
    <fieldset className="m-0 border-0 p-0">
      <legend className="mb-2 text-xs font-medium text-muted-foreground">
        {props.labels.selectionLegend}
      </legend>
      <InboxChoiceList
        item={props.item}
        selectionId={props.selectionId}
        labels={props.labels}
        onSelectOption={props.onSelectOption}
      />
    </fieldset>
  </div>
);
