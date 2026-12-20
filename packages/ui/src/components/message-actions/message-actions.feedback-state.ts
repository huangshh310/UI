"use client";

/** MessageActions 的投票与反馈原因面板状态：按版本隔离投票，支持受控 vote。 */
import { useCallback, useState } from "react";
import { useResettableTimer } from "./message-actions.timer.js";
import type {
  MessageActionsLabels,
  MessageActionsProps,
  MessageFeedbackReason,
  MessageFeedbackVote,
} from "./message-actions.types.js";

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

export function useFeedbackState(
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
