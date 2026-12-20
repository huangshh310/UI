"use client";

/**
 * 线程交互状态：明细折叠与已解决态（受控 / 非受控）。
 */
import { useState } from "react";

export const useThreadInteractions = ({
  resolved,
  defaultResolved,
  onResolveChange,
}: {
  resolved?: boolean;
  defaultResolved?: boolean;
  onResolveChange?: (resolved: boolean) => void;
}) => {
  const [openDetails, setOpenDetails] = useState<ReadonlySet<string>>(() => new Set());
  const [innerResolved, setInnerResolved] = useState(defaultResolved ?? false);
  const currentResolved = resolved ?? innerResolved;

  const toggleDetails = (id: string) =>
    setOpenDetails((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const toggleResolved = () => {
    if (resolved === undefined) setInnerResolved(!currentResolved);
    onResolveChange?.(!currentResolved);
  };

  return { openDetails, toggleDetails, resolved: currentResolved, toggleResolved };
};
