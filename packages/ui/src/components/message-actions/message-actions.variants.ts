import type {
  MessageActionsLabels,
  MessageActionsSurface,
  MessageFeedbackReason,
} from "./message-actions.types.js";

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
