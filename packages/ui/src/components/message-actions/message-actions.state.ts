"use client";

/** MessageActions 的控制器：版本切换、复制、重新生成与朗读状态，汇总投票反馈状态。 */
import { useCallback, useMemo, useState } from "react";
import { useFeedbackState } from "./message-actions.feedback-state.js";
import { useResettableTimer } from "./message-actions.timer.js";
import type {
  MessageActionsLabels,
  MessageActionsProps,
  MessageFeedbackReason,
  MessageFeedbackVote,
} from "./message-actions.types.js";
import {
  DEFAULT_FEEDBACK_REASONS,
  DEFAULT_MESSAGE_ACTIONS_LABELS,
} from "./message-actions.variants.js";

export interface MessageActionsController {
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

export function useMessageActionsController(props: MessageActionsProps): MessageActionsController {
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
