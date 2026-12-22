// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  RotateCw,
  ThumbsDown,
  ThumbsUp,
  Volume2,
  X,
} from "lucide-react";
import {
  type ComponentProps,
  type ReactNode,
  type Ref,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

/** MessageActions 的默认文案 */
export const DEFAULT_MESSAGE_ACTIONS_LABELS: MessageActionsLabels = {
  group: "消息操作",
  copy: "复制回复",
  copied: "已复制",
  copyTip: "复制",
  regenerate: "重新生成",
  regenerating: "正在重新生成",
  previousVersion: "上一版本",
  nextVersion: "下一版本",
  versionStatus: (current, total) => `版本 ${current} / ${total}`,
  like: "赞同回复",
  likeTip: "有帮助",
  dislike: "不满意回复",
  dislikeTip: "不满意",
  speak: "朗读回复",
  stopSpeaking: "停止朗读",
  speakTip: "朗读",
  stopTip: "停止",
  feedbackTitle: "哪里不够理想？",
  closeFeedback: "关闭反馈",
  customReason: "补充原因",
  customReasonPlaceholder: "补充具体问题，回车提交",
  send: "发送",
  thanks: "感谢反馈",
  announceCopied: "已复制到剪贴板",
  announceRegenerating: "正在重新生成回复",
  announceLiked: "已赞同回复",
  announceDisliked: "已标记不满意",
  announceVoteCleared: "已取消评价",
  announceSpeaking: "正在朗读回复",
  announceSpeakingStopped: "已停止朗读",
};

export const DEFAULT_FEEDBACK_REASONS: readonly MessageFeedbackReason[] = [
  { id: "inaccurate", label: "不准确" },
  { id: "too-long", label: "过于冗长" },
  { id: "off-instructions", label: "未遵循指令" },
  { id: "other", label: "其他", requiresInput: true },
];

export const messageActionsSurfaceStyles: Record<
  MessageActionsSurface,
  {
    root: string;
    bar: string;
    iconBtn: string;
    iconBtnActive: string;
    copiedBadge: string;
    speakActive: string;
    drawerCard: string;
    chipIdle: string;
    chipSelected: string;
    sendBtn: string;
  }
> = {
  clean: {
    root: "@container flex w-full min-w-0 flex-col font-sans text-[13px] leading-5 text-foreground [&_*]:box-border",
    bar: "flex flex-wrap items-center gap-0.5 py-0.5",
    iconBtn:
      "group/btn relative m-0 inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none [@media(pointer:coarse)]:size-9",
    iconBtnActive: "bg-muted text-foreground",
    copiedBadge: "inline-flex size-4.5 items-center justify-center rounded-full bg-kept text-white",
    speakActive: "bg-trail/12 text-trail-strong",
    drawerCard: "mt-2 flex flex-col gap-2.5 border-t border-border/80 pt-2.5",
    chipIdle:
      "m-0 inline-flex h-7 cursor-pointer appearance-none items-center rounded-lg border-0 bg-muted/60 px-2.5 font-sans text-[12px] font-medium text-muted-foreground ring-1 ring-border/75 ring-inset outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring [@media(pointer:coarse)]:h-8",
    chipSelected:
      "m-0 inline-flex h-7 cursor-pointer appearance-none items-center rounded-lg border-0 bg-accent px-2.5 font-sans text-[12px] font-medium text-foreground ring-1 ring-foreground/25 ring-inset outline-none transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring [@media(pointer:coarse)]:h-8",
    sendBtn:
      "m-0 inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-lg border-0 bg-foreground px-3 font-sans text-[12px] font-medium text-background outline-none transition-opacity duration-(--ui-duration-fast) hover:opacity-90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40 @max-[320px]:w-full",
  },
  classic: {
    root: "@container flex w-full min-w-0 flex-col rounded-2xl bg-muted/75 p-1.5 font-sans text-[13px] leading-5 text-foreground ring-1 ring-border/75 [&_*]:box-border",
    bar: "flex min-h-[34px] flex-wrap items-center gap-0.5 px-1",
    iconBtn:
      "group/btn relative m-0 inline-flex size-7.5 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-full border-0 bg-transparent text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-card hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none [@media(pointer:coarse)]:size-9.5",
    iconBtnActive: "text-foreground",
    copiedBadge:
      "inline-flex size-6 items-center justify-center rounded-full bg-card text-success ring-1 ring-border shadow-2xs",
    speakActive: "bg-trail/16 text-trail-strong",
    drawerCard:
      "mt-1.5 flex flex-col gap-2.5 rounded-xl bg-card p-3 shadow-2xs ring-1 ring-border/80",
    chipIdle:
      "m-0 inline-flex h-7 cursor-pointer appearance-none items-center rounded-full border-0 bg-muted/70 px-2.5 font-sans text-[12px] font-medium text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring [@media(pointer:coarse)]:h-8",
    chipSelected:
      "m-0 inline-flex h-7 cursor-pointer appearance-none items-center rounded-full border-0 bg-trail/16 px-2.5 font-sans text-[12px] font-medium text-trail-strong ring-1 ring-trail/30 ring-inset outline-none transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring [@media(pointer:coarse)]:h-8",
    sendBtn:
      "m-0 inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-full border-0 bg-foreground px-3.5 font-sans text-[12px] font-medium text-background outline-none transition-opacity duration-(--ui-duration-fast) hover:opacity-90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40 @max-[320px]:w-full",
  },
};

export const messageActionsMotion = `
[data-slot="message-actions"][data-quiet="true"] {
  opacity: 0.42;
  transition: opacity var(--ui-duration-fast) var(--ui-ease-out);
}
[data-ui-message]:hover [data-slot="message-actions"][data-quiet="true"],
[data-ui-message]:focus-within [data-slot="message-actions"][data-quiet="true"],
[data-slot="message"]:hover [data-slot="message-actions"][data-quiet="true"],
[data-slot="message"]:focus-within [data-slot="message-actions"][data-quiet="true"],
[data-slot="message-actions"][data-quiet="true"]:hover,
[data-slot="message-actions"][data-quiet="true"]:focus-within,
[data-slot="message-actions"][data-engaged="true"] {
  opacity: 1;
}
@media (pointer: coarse) {
  [data-slot="message-actions"][data-quiet="true"] {
    opacity: 1;
  }
}
@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-ma-pop {
    0% { transform: scale(0.84); }
    55% { transform: scale(1.16); }
    100% { transform: scale(1); }
  }
  @keyframes matt-ma-check {
    from { opacity: 0; transform: scale(0.75); filter: blur(2px); }
    to { opacity: 1; transform: scale(1); filter: blur(0); }
  }
  @keyframes matt-ma-spin {
    to { transform: rotate(360deg); }
  }
  @keyframes matt-ma-eq {
    0%, 100% { transform: scaleY(0.35); }
    50% { transform: scaleY(1); }
  }
  @keyframes matt-ma-version-in {
    from { opacity: 0.35; filter: blur(3px); }
    to { opacity: 1; filter: blur(0); }
  }
  [data-slot="message-action-pop"] {
    animation: matt-ma-pop 280ms var(--ui-ease-out);
  }
  [data-slot="message-action-copied"] {
    animation: matt-ma-check 200ms var(--ui-ease-out);
  }
  [data-slot="message-action-spin"] {
    animation: matt-ma-spin 720ms linear infinite;
  }
  [data-slot="message-eq-bar"] {
    transform-origin: bottom;
    animation: matt-ma-eq 780ms ease-in-out infinite;
  }
  [data-slot="message-version-text"] {
    animation: matt-ma-version-in 260ms var(--ui-ease-out);
  }
}`;
export type MessageActionItemKey = "copy" | "regenerate" | "feedback" | "speak";

export type MessageActionsSurface = "clean" | "classic";

export type MessageFeedbackVote = "up" | "down" | null;

export interface MessageFeedbackReason {
  id: string;
  label: string;
  /** 选中后在下方展开单行自由文本输入框 */
  requiresInput?: boolean;
}

export interface MessageFeedbackDetail {
  version: number;
  reasonId?: string;
  reasonLabel?: string;
  customText?: string;
}

export interface MessageVersionTextProps extends ComponentProps<"div"> {
  /** 当前展示的文本内容 */
  text: string;
  /** 版本标识，变化时触发微模糊跨淡过渡 */
  versionKey?: string | number;
}

/** MessageActions 内部生成的全部文案；Tip 为悬停气泡，announce 前缀为读屏播报 */
export interface MessageActionsLabels {
  group: string;
  copy: string;
  copied: string;
  copyTip: string;
  regenerate: string;
  regenerating: string;
  previousVersion: string;
  nextVersion: string;
  versionStatus: (current: number, total: number) => string;
  like: string;
  likeTip: string;
  dislike: string;
  dislikeTip: string;
  speak: string;
  stopSpeaking: string;
  speakTip: string;
  stopTip: string;
  feedbackTitle: string;
  closeFeedback: string;
  customReason: string;
  customReasonPlaceholder: string;
  send: string;
  thanks: string;
  announceCopied: string;
  announceRegenerating: string;
  announceLiked: string;
  announceDisliked: string;
  announceVoteCleared: string;
  announceSpeaking: string;
  announceSpeakingStopped: string;
}

export interface MessageActionsProps extends Omit<ComponentProps<"div">, "onCopy"> {
  /** 当前消息纯文本；传入 text 或任意声明式交互回调时启用完整工具栏模式 */
  text?: string;
  /** 启用的核心操作顺序，默认 ["copy", "regenerate", "feedback", "speak"] */
  actions?: readonly MessageActionItemKey[];
  /** 视觉预设：clean（极简无托盘）或 classic（灰底托盘 + 内嵌反馈子卡） */
  surface?: MessageActionsSurface;
  /** 静默模式：未交互时淡化，悬停/聚焦宿主消息或激活状态时恢复高亮；默认在声明式模式下为 true */
  quiet?: boolean;
  /** 兼容旧版 MessageActions 的悬停显隐属性 */
  revealOnHover?: boolean;
  /** 版本总数或版本文本数组；>= 2 时在重新生成右侧展开版本切换器 */
  versions?: number | readonly string[];
  /** 受控当前版本索引（0-based） */
  version?: number;
  /** 非受控初始版本索引（默认最新版本） */
  defaultVersion?: number;
  /** 切换版本回调 */
  onVersionChange?: (index: number) => void;
  /** 复制按钮回调（复制到剪贴板由组件完成） */
  onCopy?: (text: string) => void;
  /** 重新生成回调；未提供时不渲染重新生成按钮 */
  onRegenerate?: () => void;
  /** 受控重新生成进行中状态（图标持续旋转并保持操作栏常亮） */
  regenerating?: boolean;
  /** 受控当前版本的投票状态 */
  vote?: MessageFeedbackVote;
  /** 非受控初始版本的投票状态 */
  defaultVote?: MessageFeedbackVote;
  /** 投票变化回调，携带所属版本索引 */
  onVoteChange?: (vote: MessageFeedbackVote, version: number) => void;
  /**
   * 投票与原因提交回调（投票即时触发一次，提交原因后携 detail 再触发一次）。
   * 未提供时不展开原因面板；onFeedback 与 onVoteChange 都未提供时不渲染赞踩按钮。
   */
  onFeedback?: (vote: MessageFeedbackVote, detail?: MessageFeedbackDetail) => void;
  /** 自定义点踩原因列表 */
  reasons?: readonly MessageFeedbackReason[];
  /** 受控朗读状态；朗读结束时由使用者置回 false */
  speaking?: boolean;
  /** 非受控初始朗读状态 */
  defaultSpeaking?: boolean;
  /** 朗读状态切换回调；未提供时不渲染朗读按钮 */
  onSpeak?: (speaking: boolean, text: string) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<MessageActionsLabels>;
  /** 核心操作右侧的扩展槽（如分享、分支或更多菜单） */
  extraActions?: ReactNode;
}
function ActionTip({ text, forceShow }: { text: string; forceShow?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute bottom-full left-1/2 z-(--ui-z-tooltip) mb-1.5 -translate-x-1/2 rounded-md bg-popover px-2 py-0.5 text-[11px] leading-4 font-medium whitespace-nowrap text-popover-foreground shadow-sm ring-1 ring-border transition-opacity duration-(--ui-duration-fast)",
        forceShow
          ? "opacity-100"
          : "opacity-0 group-hover/btn:opacity-100 group-focus-visible/btn:opacity-100 [@media(pointer:coarse)]:hidden",
      )}
    >
      {text}
    </span>
  );
}

function ActionIconBtn({
  ref,
  label,
  tip,
  forceTip,
  pressed,
  expanded,
  controls,
  activeClass,
  surface,
  onClick,
  children,
}: {
  ref?: Ref<HTMLButtonElement>;
  label: string;
  tip: string;
  forceTip?: boolean;
  pressed?: boolean;
  expanded?: boolean;
  controls?: string;
  activeClass?: string;
  surface: MessageActionsSurface;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      aria-expanded={expanded}
      aria-controls={controls}
      onClick={onClick}
      className={cn(messageActionsSurfaceStyles[surface].iconBtn, activeClass)}
    >
      {children}
      <ActionTip text={tip} forceShow={forceTip} />
    </button>
  );
}

function CopyActionButton({
  controller,
  surface,
}: {
  controller: MessageActionsController;
  surface: MessageActionsSurface;
}) {
  const styles = messageActionsSurfaceStyles[surface];
  return (
    <ActionIconBtn
      label={controller.copied ? controller.labels.copied : controller.labels.copy}
      tip={controller.copied ? controller.labels.copied : controller.labels.copyTip}
      forceTip={controller.copied}
      surface={surface}
      onClick={controller.onCopyClick}
    >
      {controller.copied ? (
        <span data-slot="message-action-copied" className={styles.copiedBadge}>
          <Check aria-hidden="true" className="size-3 stroke-[2.5]" />
        </span>
      ) : (
        <Copy aria-hidden="true" className="size-3.5" />
      )}
    </ActionIconBtn>
  );
}

function VersionSwitcher({
  controller,
  onStep,
}: {
  controller: MessageActionsController;
  onStep: (delta: number) => void;
}) {
  const { versionIndex, versionCount, labels } = controller;
  const btnCls =
    "m-0 inline-flex h-7 w-5 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-35";

  return (
    <span
      data-slot="message-version-switcher"
      className="inline-flex items-center gap-0.5 px-0.5 text-[12px] text-muted-foreground tabular-nums"
    >
      <button
        type="button"
        aria-label={labels.previousVersion}
        disabled={versionIndex <= 0}
        onClick={() => onStep(-1)}
        className={btnCls}
      >
        <ChevronLeft aria-hidden="true" className="size-3.5" />
      </button>
      <span
        aria-label={labels.versionStatus(versionIndex + 1, versionCount)}
        className="px-0.5 font-medium"
      >
        <span className="text-foreground">{versionIndex + 1}</span>
        <span className="mx-0.5 opacity-60">/</span>
        <span>{versionCount}</span>
      </span>
      <button
        type="button"
        aria-label={labels.nextVersion}
        disabled={versionIndex >= versionCount - 1}
        onClick={() => onStep(1)}
        className={btnCls}
      >
        <ChevronRight aria-hidden="true" className="size-3.5" />
      </button>
    </span>
  );
}

function RegenerateActionGroup({
  controller,
  surface,
  showButton,
}: {
  controller: MessageActionsController;
  surface: MessageActionsSurface;
  showButton: boolean;
}) {
  const { labels } = controller;
  return (
    <span className="inline-flex items-center">
      {showButton && (
        <ActionIconBtn
          label={controller.spinning ? labels.regenerating : labels.regenerate}
          tip={labels.regenerate}
          surface={surface}
          onClick={controller.onRegenerateClick}
        >
          <RotateCw
            aria-hidden="true"
            data-slot={controller.spinning ? "message-action-spin" : undefined}
            className="size-3.5"
          />
        </ActionIconBtn>
      )}
      {controller.versionCount >= 2 && (
        <VersionSwitcher controller={controller} onStep={controller.onStepVersion} />
      )}
    </span>
  );
}

function VoteGlyph({
  direction,
  active,
  popping,
}: {
  direction: "up" | "down";
  active: boolean;
  popping: boolean;
}) {
  const Icon = direction === "up" ? ThumbsUp : ThumbsDown;
  return (
    <Icon
      aria-hidden="true"
      data-slot={popping ? "message-action-pop" : undefined}
      className={cn("size-3.5", active && "fill-current")}
    />
  );
}

function VoteActionButtons({
  controller,
  surface,
  panelId,
  badBtnRef,
}: {
  controller: MessageActionsController;
  surface: MessageActionsSurface;
  panelId?: string;
  badBtnRef: Ref<HTMLButtonElement>;
}) {
  const { labels } = controller;
  const activeCls = messageActionsSurfaceStyles[surface].iconBtnActive;
  const isUp = controller.vote === "up";
  const isDown = controller.vote === "down";

  return (
    <>
      <ActionIconBtn
        label={labels.like}
        tip={labels.likeTip}
        pressed={isUp}
        activeClass={isUp ? activeCls : undefined}
        surface={surface}
        onClick={() => controller.onVoteClick("up")}
      >
        <VoteGlyph direction="up" active={isUp} popping={controller.popVote === "up"} />
      </ActionIconBtn>
      <ActionIconBtn
        ref={badBtnRef}
        label={labels.dislike}
        tip={labels.dislikeTip}
        pressed={isDown}
        expanded={panelId ? controller.drawerOpen : undefined}
        controls={panelId}
        activeClass={isDown ? activeCls : undefined}
        surface={surface}
        onClick={() => controller.onVoteClick("down")}
      >
        <VoteGlyph direction="down" active={isDown} popping={controller.popVote === "down"} />
      </ActionIconBtn>
    </>
  );
}

const EQ_BARS = [
  { height: 7, delay: "0ms" },
  { height: 12, delay: "160ms" },
  { height: 9, delay: "320ms" },
  { height: 13, delay: "110ms" },
];

function SpeakActionButton({
  controller,
  surface,
}: {
  controller: MessageActionsController;
  surface: MessageActionsSurface;
}) {
  const styles = messageActionsSurfaceStyles[surface];
  return (
    <ActionIconBtn
      label={controller.speaking ? controller.labels.stopSpeaking : controller.labels.speak}
      tip={controller.speaking ? controller.labels.stopTip : controller.labels.speakTip}
      pressed={controller.speaking}
      activeClass={controller.speaking ? styles.speakActive : undefined}
      surface={surface}
      onClick={controller.onSpeakClick}
    >
      {controller.speaking ? (
        <span aria-hidden="true" className="inline-flex h-3.5 items-end gap-[2px]">
          {EQ_BARS.map((bar, idx) => (
            <span
              key={idx}
              data-slot="message-eq-bar"
              className="w-[2px] rounded-full bg-current"
              style={{ height: bar.height, animationDelay: bar.delay }}
            />
          ))}
        </span>
      ) : (
        <Volume2 aria-hidden="true" className="size-3.5" />
      )}
    </ActionIconBtn>
  );
}
type Announce = (msg: string) => void;

function useVersionVotes(versionIndex: number, initialIndex: number, props: MessageActionsProps) {
  const [votes, setVotes] = useState<Record<number, MessageFeedbackVote>>(() =>
    props.defaultVote ? { [initialIndex]: props.defaultVote } : {},
  );
  const [popVote, setPopVote] = useState<"up" | "down" | null>(null);
  const popTimer = useResettableTimer();
  const vote = props.vote !== undefined ? props.vote : (votes[versionIndex] ?? null);
  const { vote: controlledVote, onVoteChange } = props;

  const toggleVote = useCallback(
    (target: "up" | "down"): MessageFeedbackVote => {
      const next: MessageFeedbackVote = vote === target ? null : target;
      if (controlledVote === undefined) setVotes((prev) => ({ ...prev, [versionIndex]: next }));
      onVoteChange?.(next, versionIndex);
      if (next) {
        setPopVote(next);
        popTimer.schedule(() => setPopVote(null), 320);
      }
      return next;
    },
    [controlledVote, onVoteChange, popTimer, versionIndex, vote],
  );

  return { vote, popVote, toggleVote };
}

function resolveFeedbackSubmission(
  reasons: readonly MessageFeedbackReason[],
  selectedReasonId: string | null,
  customText: string,
  versionIndex: number,
) {
  const reason = reasons.find((item) => item.id === selectedReasonId);
  const trimmed = customText.trim();
  if (!reason || (reason.requiresInput && trimmed.length === 0)) return null;
  return {
    version: versionIndex,
    reasonId: reason.id,
    reasonLabel: reason.label,
    customText: reason.requiresInput ? trimmed : undefined,
  };
}

const EMPTY_FEEDBACK_DRAFT = {
  open: false,
  reasonId: null as string | null,
  customText: "",
  thanks: false,
};

function useFeedbackDrawerForm(
  versionIndex: number,
  reasons: readonly MessageFeedbackReason[],
  onFeedback: MessageActionsProps["onFeedback"],
  announce: { set: Announce; labels: MessageActionsLabels },
) {
  const [draft, setDraft] = useState(EMPTY_FEEDBACK_DRAFT);
  const thanksTimer = useResettableTimer();

  const openDrawer = useCallback((open: boolean) => {
    setDraft({ ...EMPTY_FEEDBACK_DRAFT, open });
  }, []);

  const onSelectReason = useCallback((id: string) => {
    setDraft((prev) => ({ ...prev, reasonId: prev.reasonId === id ? null : id }));
  }, []);

  const onCustomTextChange = useCallback((value: string) => {
    setDraft((prev) => ({ ...prev, customText: value }));
  }, []);

  const onSubmitFeedback = useCallback(() => {
    const payload = resolveFeedbackSubmission(
      reasons,
      draft.reasonId,
      draft.customText,
      versionIndex,
    );
    if (!payload || !onFeedback) return;
    onFeedback("down", payload);
    setDraft((prev) => ({ ...prev, thanks: true }));
    announce.set(announce.labels.thanks);
    thanksTimer.schedule(() => setDraft(EMPTY_FEEDBACK_DRAFT), 950);
  }, [announce, draft.customText, draft.reasonId, onFeedback, reasons, thanksTimer, versionIndex]);

  const onCloseDrawer = useCallback(() => {
    setDraft((prev) => ({ ...prev, open: false }));
  }, []);

  return { draft, openDrawer, onSelectReason, onCustomTextChange, onSubmitFeedback, onCloseDrawer };
}

const resolveVoteAnnouncement = (vote: MessageFeedbackVote, labels: MessageActionsLabels) =>
  vote === "up"
    ? labels.announceLiked
    : vote === "down"
      ? labels.announceDisliked
      : labels.announceVoteCleared;

function useFeedbackState(
  versionIndex: number,
  initialIndex: number,
  reasons: readonly MessageFeedbackReason[],
  props: MessageActionsProps,
  announce: { set: Announce; labels: MessageActionsLabels },
) {
  const { vote, popVote, toggleVote } = useVersionVotes(versionIndex, initialIndex, props);
  const form = useFeedbackDrawerForm(versionIndex, reasons, props.onFeedback, announce);
  const { openDrawer } = form;
  const { onFeedback } = props;

  const onVoteClick = useCallback(
    (target: "up" | "down") => {
      const next = toggleVote(target);
      // 原因面板会提交反馈，只在提供 onFeedback 时展开
      openDrawer(next === "down" && onFeedback !== undefined);
      onFeedback?.(next, { version: versionIndex });
      announce.set(resolveVoteAnnouncement(next, announce.labels));
    },
    [announce, onFeedback, openDrawer, toggleVote, versionIndex],
  );

  return {
    vote,
    popVote,
    drawerOpen: form.draft.open,
    selectedReasonId: form.draft.reasonId,
    customText: form.draft.customText,
    thanksVisible: form.draft.thanks,
    onVoteClick,
    onSelectReason: form.onSelectReason,
    onCustomTextChange: form.onCustomTextChange,
    onSubmitFeedback: form.onSubmitFeedback,
    onCloseDrawer: form.onCloseDrawer,
  };
}
function FeedbackSubmitControl({
  thanksVisible,
  canSend,
  surface,
  labels,
  onSubmit,
}: {
  labels: MessageActionsLabels;
  thanksVisible: boolean;
  canSend: boolean;
  surface: MessageActionsSurface;
  onSubmit: () => void;
}) {
  if (thanksVisible) {
    return (
      <span
        data-slot="message-feedback-thanks"
        className="inline-flex h-7 shrink-0 items-center justify-center gap-1 rounded-full bg-kept/16 px-3 text-[12px] font-medium text-success ring-1 ring-kept/30 ring-inset @max-[320px]:w-full"
      >
        <Check aria-hidden="true" className="size-3.5 stroke-[2.5]" />
        <span>{labels.thanks}</span>
      </span>
    );
  }

  return (
    <button
      type="button"
      disabled={!canSend}
      onClick={onSubmit}
      className={messageActionsSurfaceStyles[surface].sendBtn}
    >
      {labels.send}
    </button>
  );
}

function FeedbackReasonChips({
  controller,
  surface,
}: {
  controller: MessageActionsController;
  surface: MessageActionsSurface;
}) {
  const styles = messageActionsSurfaceStyles[surface];
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-1.5">
      {controller.reasons.map((reason) => {
        const selected = controller.selectedReasonId === reason.id;
        return (
          <button
            key={reason.id}
            type="button"
            aria-pressed={selected}
            onClick={() => controller.onSelectReason(reason.id)}
            className={selected ? styles.chipSelected : styles.chipIdle}
          >
            {reason.label}
          </button>
        );
      })}
    </div>
  );
}

function FeedbackCustomInput({
  value,
  canSend,
  labels,
  onChange,
  onSubmit,
}: {
  labels: MessageActionsLabels;
  value: string;
  canSend: boolean;
  onChange: (next: string) => void;
  onSubmit: () => void;
}) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter" && canSend) {
          e.preventDefault();
          onSubmit();
        }
      }}
      aria-label={labels.customReason}
      placeholder={labels.customReasonPlaceholder}
      className="h-8.5 w-full rounded-lg border border-solid border-border bg-background px-2.5 font-sans text-[12.5px] text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    />
  );
}

function FeedbackDrawerInner({
  controller,
  surface,
  onCloseAndReturnFocus,
}: {
  controller: MessageActionsController;
  surface: MessageActionsSurface;
  onCloseAndReturnFocus: () => void;
}) {
  const styles = messageActionsSurfaceStyles[surface];
  const { labels } = controller;
  const activeReason = controller.reasons.find((r) => r.id === controller.selectedReasonId);
  const needsInput = Boolean(activeReason?.requiresInput);
  const canSend = Boolean(activeReason) && (!needsInput || controller.customText.trim().length > 0);

  return (
    <div className={styles.drawerCard}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-semibold text-foreground">{labels.feedbackTitle}</span>
        <button
          type="button"
          aria-label={labels.closeFeedback}
          onClick={onCloseAndReturnFocus}
          className="m-0 inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <X aria-hidden="true" className="size-3.5" />
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <FeedbackReasonChips controller={controller} surface={surface} />
        <FeedbackSubmitControl
          thanksVisible={controller.thanksVisible}
          canSend={canSend}
          surface={surface}
          labels={labels}
          onSubmit={controller.onSubmitFeedback}
        />
      </div>

      {needsInput && (
        <FeedbackCustomInput
          value={controller.customText}
          canSend={canSend}
          labels={labels}
          onChange={controller.onCustomTextChange}
          onSubmit={controller.onSubmitFeedback}
        />
      )}
    </div>
  );
}

function MessageFeedbackDrawer({
  panelId,
  controller,
  surface,
  badBtnRef,
}: {
  panelId: string;
  controller: MessageActionsController;
  surface: MessageActionsSurface;
  badBtnRef: RefObject<HTMLButtonElement | null>;
}) {
  const closeAndReturn = () => {
    controller.onCloseDrawer();
    badBtnRef.current?.focus();
  };

  useEffect(() => {
    if (!controller.drawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      controller.onCloseDrawer();
      badBtnRef.current?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [badBtnRef, controller]);

  return (
    <div
      id={panelId}
      data-slot="message-feedback-drawer"
      data-open={controller.drawerOpen ? "true" : undefined}
      className="grid transition-[grid-template-rows] duration-(--ui-duration-normal) ease-out motion-reduce:transition-none"
      style={{ gridTemplateRows: controller.drawerOpen ? "1fr" : "0fr" }}
    >
      <div className="overflow-hidden" inert={!controller.drawerOpen}>
        <FeedbackDrawerInner
          controller={controller}
          surface={surface}
          onCloseAndReturnFocus={closeAndReturn}
        />
      </div>
    </div>
  );
}
interface MessageActionsController {
  labels: MessageActionsLabels;
  activeText: string;
  versionCount: number;
  versionIndex: number;
  copied: boolean;
  spinning: boolean;
  vote: MessageFeedbackVote;
  popVote: "up" | "down" | null;
  drawerOpen: boolean;
  selectedReasonId: string | null;
  customText: string;
  thanksVisible: boolean;
  speaking: boolean;
  engaged: boolean;
  announce: string;
  reasons: readonly MessageFeedbackReason[];
  onCopyClick: () => void;
  onRegenerateClick: () => void;
  onStepVersion: (delta: number) => void;
  onVoteClick: (next: "up" | "down") => void;
  onSelectReason: (reasonId: string) => void;
  onCustomTextChange: (value: string) => void;
  onSubmitFeedback: () => void;
  onCloseDrawer: () => void;
  onSpeakClick: () => void;
}

interface AnnounceApi {
  set: (msg: string) => void;
  labels: MessageActionsLabels;
}

function resolveVersionMeta(props: MessageActionsProps) {
  const versionTexts = Array.isArray(props.versions) ? props.versions : null;
  const versionCount = versionTexts
    ? versionTexts.length
    : typeof props.versions === "number"
      ? Math.max(1, Math.floor(props.versions))
      : 1;
  const initialIndex =
    props.defaultVersion !== undefined
      ? Math.max(0, Math.min(versionCount - 1, props.defaultVersion))
      : Math.max(0, versionCount - 1);
  return { versionTexts, versionCount, initialIndex };
}

function useCopyAndRegen(activeText: string, props: MessageActionsProps, announce: AnnounceApi) {
  const [copied, setCopied] = useState(false);
  const [pulseSpin, setPulseSpin] = useState(false);
  const copyTimer = useResettableTimer();
  const spinTimer = useResettableTimer();
  const { onCopy, onRegenerate, regenerating } = props;

  const onCopyClick = useCallback(() => {
    navigator.clipboard?.writeText(activeText).catch(() => {});
    onCopy?.(activeText);
    setCopied(true);
    announce.set(announce.labels.announceCopied);
    copyTimer.schedule(() => setCopied(false), 1600);
  }, [activeText, announce, copyTimer, onCopy]);

  const onRegenerateClick = useCallback(() => {
    onRegenerate?.();
    if (regenerating === undefined) {
      setPulseSpin(true);
      spinTimer.schedule(() => setPulseSpin(false), 650);
    }
    announce.set(announce.labels.announceRegenerating);
  }, [announce, onRegenerate, regenerating, spinTimer]);

  return {
    copied,
    spinning: Boolean(regenerating || pulseSpin),
    onCopyClick,
    onRegenerateClick,
  };
}

function useSpeakState(activeText: string, props: MessageActionsProps, announce: AnnounceApi) {
  const [innerSpeaking, setInnerSpeaking] = useState(props.defaultSpeaking ?? false);
  const speaking = props.speaking ?? innerSpeaking;
  const { speaking: controlled, onSpeak } = props;

  const onSpeakClick = useCallback(() => {
    const next = !speaking;
    if (controlled === undefined) setInnerSpeaking(next);
    onSpeak?.(next, activeText);
    announce.set(next ? announce.labels.announceSpeaking : announce.labels.announceSpeakingStopped);
  }, [activeText, announce, controlled, onSpeak, speaking]);

  return { speaking, onSpeakClick };
}

function useMessageActionsController(props: MessageActionsProps): MessageActionsController {
  const { versionTexts, versionCount, initialIndex } = resolveVersionMeta(props);
  const [innerVersion, setInnerVersion] = useState(initialIndex);
  const [announceText, setAnnounce] = useState("");
  const labels = useMemo(
    () => ({ ...DEFAULT_MESSAGE_ACTIONS_LABELS, ...props.labels }),
    [props.labels],
  );
  const announce = useMemo<AnnounceApi>(() => ({ set: setAnnounce, labels }), [labels]);
  const rawVersion = props.version ?? innerVersion;
  const versionIndex = Math.max(0, Math.min(versionCount - 1, rawVersion));
  const activeText = props.text ?? versionTexts?.[versionIndex] ?? "";
  const reasons = props.reasons ?? DEFAULT_FEEDBACK_REASONS;

  const copyRegen = useCopyAndRegen(activeText, props, announce);
  const speakState = useSpeakState(activeText, props, announce);
  const feedbackState = useFeedbackState(versionIndex, initialIndex, reasons, props, announce);

  const onStepVersion = useCallback(
    (delta: number) => {
      const next = Math.max(0, Math.min(versionCount - 1, versionIndex + delta));
      if (next === versionIndex) return;
      if (props.version === undefined) setInnerVersion(next);
      feedbackState.onCloseDrawer();
      props.onVersionChange?.(next);
      setAnnounce(labels.versionStatus(next + 1, versionCount));
    },
    [feedbackState, labels, props, versionCount, versionIndex],
  );

  const engaged =
    copyRegen.copied || copyRegen.spinning || feedbackState.drawerOpen || speakState.speaking;

  return {
    labels,
    activeText,
    versionCount,
    versionIndex,
    ...copyRegen,
    ...feedbackState,
    ...speakState,
    engaged,
    announce: announceText,
    reasons,
    onStepVersion,
  };
}
function useResettableTimer() {
  const ref = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clear = useCallback(() => {
    if (ref.current) clearTimeout(ref.current);
    ref.current = null;
  }, []);
  const schedule = useCallback(
    (fn: () => void, ms: number) => {
      clear();
      ref.current = setTimeout(fn, ms);
    },
    [clear],
  );
  useEffect(() => clear, [clear]);
  return { schedule, clear };
}
const DEFAULT_ACTIONS: readonly MessageActionItemKey[] = [
  "copy",
  "regenerate",
  "feedback",
  "speak",
];

function isDeclarativeMode(props: MessageActionsProps): boolean {
  return (
    props.text !== undefined ||
    props.versions !== undefined ||
    props.actions !== undefined ||
    props.onCopy !== undefined ||
    props.onRegenerate !== undefined ||
    props.onFeedback !== undefined ||
    props.onVoteChange !== undefined ||
    props.onSpeak !== undefined
  );
}

function extractDivProps(props: MessageActionsProps) {
  const {
    text: _t,
    actions: _a,
    surface: _s,
    quiet: _q,
    revealOnHover: _r,
    versions: _vs,
    version: _v,
    defaultVersion: _dv,
    onVersionChange: _ovc,
    onCopy: _oc,
    onRegenerate: _or,
    regenerating: _rg,
    vote: _vt,
    defaultVote: _dvt,
    onVoteChange: _ovtc,
    onFeedback: _of,
    reasons: _rs,
    onSpeak: _os,
    speaking: _sp,
    defaultSpeaking: _dsp,
    labels: _lbs,
    extraActions: _ea,
    className: _cn,
    children: _ch,
    ...rest
  } = props;
  return rest;
}

function ActionSlotItem({
  actionKey,
  controller,
  surface,
  panelId,
  badBtnRef,
  canRegenerate,
  hasDrawer,
}: {
  canRegenerate: boolean;
  hasDrawer: boolean;
  actionKey: MessageActionItemKey;
  controller: ReturnType<typeof useMessageActionsController>;
  surface: "clean" | "classic";
  panelId: string;
  badBtnRef: RefObject<HTMLButtonElement | null>;
}) {
  if (actionKey === "copy") {
    return <CopyActionButton controller={controller} surface={surface} />;
  }
  if (actionKey === "regenerate") {
    return (
      <RegenerateActionGroup controller={controller} surface={surface} showButton={canRegenerate} />
    );
  }
  if (actionKey === "feedback") {
    return (
      <VoteActionButtons
        controller={controller}
        surface={surface}
        panelId={hasDrawer ? panelId : undefined}
        badBtnRef={badBtnRef}
      />
    );
  }
  return <SpeakActionButton controller={controller} surface={surface} />;
}

/** 业务动作只在提供对应回调时渲染入口；复制由组件写入剪贴板，始终可用 */
function isActionAvailable(key: MessageActionItemKey, props: MessageActionsProps): boolean {
  if (key === "regenerate") return props.onRegenerate !== undefined || hasVersions(props);
  if (key === "feedback") return props.onFeedback !== undefined || props.onVoteChange !== undefined;
  if (key === "speak") return props.onSpeak !== undefined;
  return true;
}

function hasVersions(props: MessageActionsProps): boolean {
  const { versions } = props;
  if (typeof versions === "number") return versions >= 2;
  return (versions?.length ?? 0) >= 2;
}

function DeclarativeMessageActions(props: MessageActionsProps) {
  const surface = props.surface ?? "clean";
  const actions = (props.actions ?? DEFAULT_ACTIONS).filter((key) => isActionAvailable(key, props));
  const quiet = props.quiet ?? props.revealOnHover ?? true;
  const panelId = useId();
  const badBtnRef = useRef<HTMLButtonElement | null>(null);
  const controller = useMessageActionsController(props);
  const styles = messageActionsSurfaceStyles[surface];

  return (
    <div
      data-slot="message-actions"
      data-surface={surface}
      data-quiet={quiet ? "true" : undefined}
      data-engaged={controller.engaged ? "true" : undefined}
      className={cn(styles.root, props.className)}
      {...extractDivProps(props)}
    >
      <style>{messageActionsMotion}</style>
      {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 工具栏按钮分组采用 WAI-ARIA group；fieldset 会引入表单语义 */}
      <div role="group" aria-label={controller.labels.group} className={styles.bar}>
        {actions.map((key) => (
          <ActionSlotItem
            key={key}
            actionKey={key}
            controller={controller}
            surface={surface}
            panelId={panelId}
            badBtnRef={badBtnRef}
            canRegenerate={props.onRegenerate !== undefined}
            hasDrawer={props.onFeedback !== undefined}
          />
        ))}
        {props.extraActions}
      </div>
      {actions.includes("feedback") && props.onFeedback && (
        <MessageFeedbackDrawer
          panelId={panelId}
          controller={controller}
          surface={surface}
          badBtnRef={badBtnRef}
        />
      )}
      <output aria-live="polite" className="sr-only">
        {controller.announce}
      </output>
    </div>
  );
}

export function MessageActions(props: MessageActionsProps) {
  if (isDeclarativeMode(props)) {
    return <DeclarativeMessageActions {...props} />;
  }
  const { revealOnHover = false, className, children } = props;
  return (
    <div
      data-slot="message-actions"
      className={cn(
        "flex flex-wrap items-center gap-1 group-data-[from=user]/message:justify-end group-data-[variant=flat]/message:justify-start",
        revealOnHover &&
          "opacity-100 transition-opacity duration-(--ui-duration-fast) sm:opacity-0 sm:group-focus-within/message:opacity-100 sm:group-hover/message:opacity-100",
        className,
      )}
      {...extractDivProps(props)}
    >
      {children}
    </div>
  );
}

export function MessageVersionText({
  text,
  versionKey,
  className,
  ...props
}: MessageVersionTextProps) {
  return (
    <div
      key={versionKey}
      data-slot="message-version-text"
      className={cn("font-sans text-[14px] leading-6 text-foreground", className)}
      {...props}
    >
      {text}
    </div>
  );
}
