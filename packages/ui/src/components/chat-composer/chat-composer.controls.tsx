import { cn } from "@matt-ui/utils";
import {
  ArrowUp,
  ChevronDown,
  CircleCheck,
  Hand,
  LoaderCircle,
  Mic,
  Plus,
  ShieldAlert,
} from "lucide-react";
import { useState } from "react";
import { ComposerMenu } from "./chat-composer.menu.js";
import type { ComposerState } from "./chat-composer.state.js";
import { toolChoices } from "./chat-composer.tools.js";
import type { ChatApprovalMode, ChatComposerLabels } from "./chat-composer.types.js";
import { chatButton, chatIconButton, chatSendButton } from "./chat-composer.variants.js";
import { ComposerVoice } from "./chat-composer.voice.js";

const POLICY_ICONS = {
  ask: Hand,
  auto: CircleCheck,
  full: ShieldAlert,
} as const;

const POLICY_IDS: readonly ChatApprovalMode[] = ["ask", "auto", "full"];

function policyCopy(id: ChatApprovalMode, labels: ChatComposerLabels) {
  if (id === "auto") {
    return { name: labels.approvalAuto, description: labels.approvalAutoDescription };
  }
  if (id === "full") {
    return { name: labels.approvalFull, description: labels.approvalFullDescription };
  }
  return { name: labels.approvalAsk, description: labels.approvalAskDescription };
}

function ApprovalHeader({ state }: { state: ComposerState }) {
  const [expanded, setExpanded] = useState(false);
  const { labels } = state;
  return (
    <div className="px-[10px] py-[5px] text-[14px] leading-5 text-muted-foreground">
      <div className="flex items-center justify-between gap-1">
        {labels.approvalTitle}
        <button
          type="button"
          className={cn(chatButton, "h-auto text-inherit hover:underline")}
          aria-expanded={state.options.onLearnMore ? undefined : expanded}
          onClick={state.options.onLearnMore ?? (() => setExpanded(!expanded))}
        >
          {labels.learnMore}
        </button>
      </div>
      {expanded && <p>{labels.approvalHint}</p>}
    </div>
  );
}

function ComposerApproval({ state }: { state: ComposerState }) {
  const { name } = policyCopy(state.approval, state.labels);
  const Icon = POLICY_ICONS[state.approval];
  return (
    <ComposerMenu
      kind="approval"
      state={state}
      label={name}
      title={name}
      busy={state.busy}
      className={cn(
        "shrink-0 pr-3 pl-[10px] text-muted-foreground @max-[430px]:w-[34px] @max-[430px]:px-0",
        state.approval === "full" && "text-destructive",
      )}
      header={<ApprovalHeader state={state} />}
      choices={() =>
        POLICY_IDS.map((id) => {
          const copy = policyCopy(id, state.labels);
          const PolicyIcon = POLICY_ICONS[id];
          return {
            id,
            name: copy.name,
            description: copy.description,
            logo: (
              <PolicyIcon
                className={id === "full" ? "text-destructive" : undefined}
                strokeWidth={1.5}
              />
            ),
            danger: id === "full",
            checked: state.approval === id,
            choose: () => {
              state.approve(id);
              state.setMenu(null);
            },
          };
        })
      }
    >
      {state.busy ? (
        <LoaderCircle size={19} className="motion-safe:animate-spin" />
      ) : (
        <Icon size={19} />
      )}
      <span className="@max-[430px]:hidden">{name}</span>
    </ComposerMenu>
  );
}

function ComposerModel({ state }: { state: ComposerState }) {
  if (!state.model) return null;
  const name = state.model.name;
  return (
    <ComposerMenu
      kind="model"
      state={state}
      label={name}
      title={name}
      className="max-w-[48%] px-[9px] text-card-foreground @max-[300px]:gap-0 @max-[300px]:px-1"
      choices={() =>
        state.options.models.map((model) => ({
          ...model,
          checked: state.model?.id === model.id,
          choose: () => {
            state.pickModel(model);
            state.setMenu(null);
          },
        }))
      }
    >
      <bdi className="truncate">{name}</bdi>
      <ChevronDown
        size={16}
        className={cn("text-muted-foreground", state.menu === "model" && "rotate-180")}
      />
    </ComposerMenu>
  );
}

export function ComposerActions({ state }: { state: ComposerState }) {
  const { labels, options } = state;
  const locked = Boolean(options.disabled || options.readOnly);
  return (
    <>
      <ComposerMenu
        kind="add"
        state={state}
        label={labels.add}
        className={chatIconButton}
        choices={() => toolChoices(state)}
      >
        <Plus size={20} />
      </ComposerMenu>
      <ComposerApproval state={state} />
      <span className="flex-1" />
      {state.recording ? (
        <ComposerVoice state={state} />
      ) : (
        <>
          <ComposerModel state={state} />
          {options.dictation && (
            <button
              type="button"
              aria-label={labels.voice}
              disabled={locked}
              onClick={state.record}
              className={cn(chatButton, chatIconButton)}
            >
              <Mic size={19} />
            </button>
          )}
          <button
            type="button"
            aria-label={labels.send}
            disabled={!state.canSend}
            onClick={state.send}
            className={cn(chatButton, chatSendButton, "ml-[2px]")}
          >
            <ArrowUp size={19} />
          </button>
        </>
      )}
    </>
  );
}
