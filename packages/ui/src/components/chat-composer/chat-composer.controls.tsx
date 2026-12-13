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
import { toolChoices } from "./chat-composer.tools.js";
import { ComposerMenu } from "./chat-composer.menu.js";
import type { ComposerState } from "./chat-composer.state.js";
import { chatButton, chatIconButton, chatSendButton } from "./chat-composer.variants.js";
import { ComposerVoice } from "./chat-composer.voice.js";

const policies = {
  ask: {
    name: "请求批准",
    description: "编辑工作区外的文件或访问网络前，始终先询问。",
    Icon: Hand,
  },
  auto: { name: "代我批准", description: "仅在操作可能带来风险时询问。", Icon: CircleCheck },
  full: { name: "完全访问", description: "允许访问网络和计算机上的所有文件。", Icon: ShieldAlert },
};
function ApprovalHeader({ state }: { state: ComposerState }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="px-[10px] py-[5px] text-[14px] leading-5 text-muted-foreground">
      <div className="flex items-center justify-between gap-1">
        如何批准操作？
        <button
          type="button"
          className={cn(chatButton, "h-auto text-inherit hover:underline")}
          aria-expanded={state.options.onLearnMore ? undefined : expanded}
          onClick={state.options.onLearnMore ?? (() => setExpanded(!expanded))}
        >
          了解更多
        </button>
      </div>
      {expanded && (
        <p>发送消息时，助手会收到选中的审批策略。请仅对可信的工作区开放完全访问权限。</p>
      )}
    </div>
  );
}
function ComposerApproval({ state }: { state: ComposerState }) {
  const { name, Icon } = policies[state.approval];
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
        Object.entries(policies).map(([id, policy]) => ({
          id,
          name: policy.name,
          description: policy.description,
          logo: (
            <policy.Icon
              className={id === "full" ? "text-destructive" : undefined}
              strokeWidth={1.5}
            />
          ),
          danger: id === "full",
          checked: state.approval === id,
          choose: () => {
            state.approve(id as keyof typeof policies);
            state.setMenu(null);
          },
        }))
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
  return (
    <>
      <ComposerMenu
        kind="add"
        state={state}
        label="添加附件"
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
          <button
            type="button"
            aria-label="语音输入"
            onClick={state.record}
            className={cn(chatButton, chatIconButton)}
          >
            <Mic size={19} />
          </button>
          <button
            type="button"
            aria-label="发送消息"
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
