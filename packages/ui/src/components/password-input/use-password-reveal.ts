/**
 * PasswordInput 的明文可见状态：统一受控与非受控切换。
 */
import { useState } from "react";

export const usePasswordReveal = ({
  revealed,
  defaultRevealed = false,
  onRevealedChange,
}: {
  revealed?: boolean;
  defaultRevealed?: boolean;
  onRevealedChange?: (revealed: boolean) => void;
}) => {
  const controlled = revealed !== undefined;
  const [internal, setInternal] = useState(defaultRevealed);
  const shown = controlled ? revealed : internal;
  const toggle = () => {
    if (!controlled) setInternal(!shown);
    onRevealedChange?.(!shown);
  };
  return { shown, toggle };
};
