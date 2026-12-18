"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  MessageActionsProps,
  MessageFeedbackReason,
  MessageFeedbackVote,
} from "./message-actions.types.js";
import { DEFAULT_FEEDBACK_REASONS } from "./message-actions.variants.js";

export interface MessageActionsController {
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

function estimateSpeakMs(text: string, override?: number): number {
  if (override !== undefined && override > 0) return override;
  return Math.max(2600, Math.min(18000, text.length * 75));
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

function useCopyAndRegen(
  activeText: string,
  props: MessageActionsProps,
  setAnnounce: (msg: string) => void,
) {
  const [copied, setCopied] = useState(false);
  const [pulseSpin, setPulseSpin] = useState(false);
  const copyTimer = useResettableTimer();
  const spinTimer = useResettableTimer();

  const onCopyClick = useCallback(() => {
    navigator.clipboard?.writeText(activeText).catch(() => {});
    props.onCopy?.(activeText);
    setCopied(true);
    setAnnounce("已复制到剪贴板");
    copyTimer.schedule(() => setCopied(false), 1600);
  }, [activeText, copyTimer, props, setAnnounce]);

  const onRegenerateClick = useCallback(() => {
    props.onRegenerate?.();
    if (props.regenerating === undefined) {
      setPulseSpin(true);
      spinTimer.schedule(() => setPulseSpin(false), 650);
    }
    setAnnounce("正在重新生成回复");
  }, [props, setAnnounce, spinTimer]);

  return {
    copied,
    spinning: Boolean(props.regenerating || pulseSpin),
    onCopyClick,
    onRegenerateClick,
  };
}

function useSpeakState(
  activeText: string,
  props: MessageActionsProps,
  setAnnounce: (msg: string) => void,
) {
  const [innerSpeaking, setInnerSpeaking] = useState(false);
  const speakTimer = useResettableTimer();
  const speaking = props.speaking ?? innerSpeaking;

  const onSpeakClick = useCallback(() => {
    const next = !speaking;
    speakTimer.clear();
    if (props.speaking === undefined) {
      setInnerSpeaking(next);
      if (next) {
        speakTimer.schedule(
          () => setInnerSpeaking(false),
          estimateSpeakMs(activeText, props.speakDuration),
        );
      }
    }
    props.onSpeak?.(next, activeText);
    setAnnounce(next ? "正在朗读回复" : "已停止朗读");
  }, [activeText, props, setAnnounce, speakTimer, speaking]);

  return { speaking, onSpeakClick };
}

function useVersionVotes(versionIndex: number) {
  const [votes, setVotes] = useState<Record<number, MessageFeedbackVote>>({});
  const [popVote, setPopVote] = useState<"up" | "down" | null>(null);
  const popTimer = useResettableTimer();
  const vote = votes[versionIndex] ?? null;

  const toggleVote = useCallback(
    (target: "up" | "down"): MessageFeedbackVote => {
      const next: MessageFeedbackVote = vote === target ? null : target;
      setVotes((prev) => ({ ...prev, [versionIndex]: next }));
      if (next) {
        setPopVote(next);
        popTimer.schedule(() => setPopVote(null), 320);
      }
      return next;
    },
    [popTimer, versionIndex, vote],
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
  setAnnounce: (msg: string) => void,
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
    if (!payload) return;
    onFeedback?.("down", payload);
    setDraft((prev) => ({ ...prev, thanks: true }));
    setAnnounce("感谢反馈");
    thanksTimer.schedule(() => setDraft(EMPTY_FEEDBACK_DRAFT), 950);
  }, [
    draft.customText,
    draft.reasonId,
    onFeedback,
    reasons,
    setAnnounce,
    thanksTimer,
    versionIndex,
  ]);

  const onCloseDrawer = useCallback(() => {
    setDraft((prev) => ({ ...prev, open: false }));
  }, []);

  return { draft, openDrawer, onSelectReason, onCustomTextChange, onSubmitFeedback, onCloseDrawer };
}

function useFeedbackState(
  versionIndex: number,
  reasons: readonly MessageFeedbackReason[],
  onFeedback: MessageActionsProps["onFeedback"],
  setAnnounce: (msg: string) => void,
) {
  const { vote, popVote, toggleVote } = useVersionVotes(versionIndex);
  const form = useFeedbackDrawerForm(versionIndex, reasons, onFeedback, setAnnounce);
  const { openDrawer } = form;

  const onVoteClick = useCallback(
    (target: "up" | "down") => {
      const next = toggleVote(target);
      openDrawer(next === "down");
      onFeedback?.(next, { version: versionIndex });
      setAnnounce(next === "up" ? "已赞同回复" : next === "down" ? "已标记不满意" : "已取消评价");
    },
    [onFeedback, openDrawer, setAnnounce, toggleVote, versionIndex],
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

export function useMessageActionsController(props: MessageActionsProps): MessageActionsController {
  const { versionTexts, versionCount, initialIndex } = resolveVersionMeta(props);
  const [innerVersion, setInnerVersion] = useState(initialIndex);
  const [announce, setAnnounce] = useState("");
  const rawVersion = props.version ?? innerVersion;
  const versionIndex = Math.max(0, Math.min(versionCount - 1, rawVersion));
  const activeText = props.text ?? versionTexts?.[versionIndex] ?? "";
  const reasons = props.reasons ?? DEFAULT_FEEDBACK_REASONS;

  const copyRegen = useCopyAndRegen(activeText, props, setAnnounce);
  const speakState = useSpeakState(activeText, props, setAnnounce);
  const feedbackState = useFeedbackState(versionIndex, reasons, props.onFeedback, setAnnounce);

  const onStepVersion = useCallback(
    (delta: number) => {
      const next = Math.max(0, Math.min(versionCount - 1, versionIndex + delta));
      if (next === versionIndex) return;
      if (props.version === undefined) setInnerVersion(next);
      feedbackState.onCloseDrawer();
      props.onVersionChange?.(next);
      setAnnounce(`版本 ${next + 1} / ${versionCount}`);
    },
    [feedbackState, props, versionCount, versionIndex],
  );

  const engaged =
    copyRegen.copied || copyRegen.spinning || feedbackState.drawerOpen || speakState.speaking;

  return {
    activeText,
    versionCount,
    versionIndex,
    ...copyRegen,
    ...feedbackState,
    ...speakState,
    engaged,
    announce,
    reasons,
    onStepVersion,
  };
}
