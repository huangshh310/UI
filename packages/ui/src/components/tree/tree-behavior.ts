/**
 * Tree 的行为适配层：对外回调收敛为单参签名（屏蔽底座的 details 第二参），
 * 并在纯勾选场景（未使用选中 API）自动关闭选中态，避免底座语义冲突告警。
 */
import { useMemo } from "react";
import type { TreeProps } from "./tree.types.js";

type BehaviorProps = Pick<
  TreeProps,
  | "value"
  | "defaultValue"
  | "onValueChange"
  | "expanded"
  | "defaultExpanded"
  | "onExpandedChange"
  | "checkable"
  | "checked"
  | "defaultChecked"
  | "onCheckedChange"
>;

/**
 * 组装传给底座的 mode 与三组受控/回调 props：
 * 回调统一包装为单参调用，使用户签名不受底座 details 参数影响。
 */
export function useTreeBehavior({
  value,
  defaultValue,
  onValueChange,
  expanded,
  defaultExpanded,
  onExpandedChange,
  checkable = false,
  checked,
  defaultChecked,
  onCheckedChange,
}: BehaviorProps) {
  const selectionFree = value === undefined && defaultValue === undefined && !onValueChange;
  const mode = checkable && selectionFree ? ("none" as const) : undefined;

  return useMemo(
    () => ({
      mode,
      sdkSelection: {
        value,
        defaultValue,
        onValueChange: (next: string | null) => onValueChange?.(next),
      },
      sdkExpansion: {
        expanded,
        defaultExpanded,
        onExpandedChange: (next: string[]) => onExpandedChange?.(next),
      },
      sdkChecking: {
        checkable,
        checked,
        defaultChecked,
        onCheckedChange: (next: string[]) => onCheckedChange?.(next),
      },
    }),
    [
      mode,
      value,
      defaultValue,
      onValueChange,
      expanded,
      defaultExpanded,
      onExpandedChange,
      checkable,
      checked,
      defaultChecked,
      onCheckedChange,
    ],
  );
}
