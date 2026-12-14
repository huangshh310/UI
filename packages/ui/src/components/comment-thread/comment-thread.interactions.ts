"use client";

/**
 * 线程交互状态：明细折叠、已解决切换与表情回应的乐观计数。
 */
import { useRef, useState } from "react";
import type { CommentThreadMessage, CommentThreadReaction } from "./comment-thread.types.js";

interface ReactionState {
  count: number;
  mine: boolean;
}

export const useThreadInteractions = ({
  onReact,
  onResolveChange,
  defaultResolved,
}: {
  onReact?: (messageId: string, emoji: string, active: boolean) => void;
  onResolveChange?: (resolved: boolean) => void;
  defaultResolved: boolean;
}) => {
  const [openDetails, setOpenDetails] = useState<ReadonlySet<string>>(() => new Set());
  const [resolved, setResolved] = useState(defaultResolved);
  const [overrides, setOverrides] = useState<Record<string, ReactionState>>({});
  const overridesRef = useRef(overrides);

  const toggleDetails = (id: string) =>
    setOpenDetails((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const toggleResolved = () => {
    setResolved(!resolved);
    onResolveChange?.(!resolved);
  };

  const reactionFor = (message: CommentThreadMessage, reaction: CommentThreadReaction) => {
    const override = overrides[`${message.id}:${reaction.emoji}`];
    return override ? { ...reaction, ...override } : reaction;
  };

  const react = (message: CommentThreadMessage, reaction: CommentThreadReaction) => {
    const key = `${message.id}:${reaction.emoji}`;
    const current = overridesRef.current[key] ?? {
      count: reaction.count,
      mine: Boolean(reaction.mine),
    };
    const next = {
      count: Math.max(0, current.count + (current.mine ? -1 : 1)),
      mine: !current.mine,
    };
    overridesRef.current = { ...overridesRef.current, [key]: next };
    setOverrides(overridesRef.current);
    onReact?.(message.id, reaction.emoji, next.mine);
  };

  return { openDetails, toggleDetails, resolved, toggleResolved, reactionFor, react };
};
