/**
 * SearchField 的搜索词状态：统一受控与非受控更新。
 */
import { useState } from "react";

export const useSearchValue = ({
  value,
  defaultValue,
  onValueChange,
}: {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}) => {
  const controlled = value !== undefined;
  const [internal, setInternal] = useState(String(defaultValue ?? ""));
  const current = String(controlled ? value : internal);
  const update = (next: string) => {
    if (!controlled) setInternal(next);
    onValueChange?.(next);
  };
  return { current, update };
};
