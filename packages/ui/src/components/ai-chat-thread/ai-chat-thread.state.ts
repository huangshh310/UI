"use client";

/**
 * AiChatThread 的受控/非受控交互状态与原生属性分离。
 */
import { useState } from "react";
import type {
  AiChatActiveVariants,
  AiChatFeedback,
  AiChatThreadBaseProps,
  AiChatThreadProps,
  AiChatVote,
} from "./ai-chat-thread.types.js";

export function useChatThreadState(props: AiChatThreadBaseProps) {
  const [innerVariants, setInnerVariants] = useState<AiChatActiveVariants>(
    props.defaultActiveVariants ?? {},
  );
  const [innerFeedback, setInnerFeedback] = useState<AiChatFeedback>(props.defaultFeedback ?? {});
  const variants = props.activeVariants ?? innerVariants;
  const feedback = props.feedback ?? innerFeedback;

  const setVariant = (id: string, next: number) => {
    const updated = { ...variants, [id]: next };
    if (props.activeVariants === undefined) setInnerVariants(updated);
    props.onActiveVariantsChange?.(updated);
  };
  const handleVote = (id: string, vote: AiChatVote) => {
    const updated = { ...feedback, [id]: vote };
    if (props.feedback === undefined) setInnerFeedback(updated);
    props.onFeedbackChange?.(updated);
    props.onFeedback?.(id, vote);
  };
  const handleFollowUp = (prompt: string) => {
    props.onFollowUp?.(prompt);
    props.onSend?.(prompt);
  };

  return { variants, feedback, setVariant, handleVote, handleFollowUp };
}

export function nativeThreadDivProps<TSource>(props: AiChatThreadProps<TSource>) {
  const {
    data: _d,
    adapter: _a,
    status: _s,
    error: _e,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    variant: _v,
    showTimestamps: _st,
    followUps: _fu,
    showComposer: _sc,
    modelName: _mn,
    effortLabel: _el,
    showCheckpoints: _scp,
    footerNote: _fn,
    feedback: _fb,
    defaultFeedback: _dfb,
    onFeedbackChange: _ofbc,
    activeVariants: _av,
    defaultActiveVariants: _dav,
    onActiveVariantsChange: _oavc,
    onCopy: _oc,
    onFeedback: _ofb,
    onFollowUp: _ofu,
    onSend: _os,
    onRegenerate: _oreg,
    onStop: _ost,
    labels: _lb,
    className: _cls,
    ...rest
  } = props;
  return rest;
}
