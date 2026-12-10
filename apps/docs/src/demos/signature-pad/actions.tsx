"use client";

/**
 * 撤销/重做/清空操作区：按钮可用性由 canUndo/canRedo 驱动，
 * 每次笔画结束后刷新状态；键盘 Cmd/Ctrl+Z 同样生效。
 */
import { SignaturePad } from "@matt-ui/ui";
import type { SignaturePadRef } from "@matt-ui/ui";
import { Redo2, Trash2, Undo2 } from "lucide-react";
import { useRef, useState } from "react";
import type { ReactNode } from "react";

const actionButtonClass =
  "inline-flex appearance-none items-center gap-1 rounded-lg border border-solid border-border/70 bg-card px-2.5 py-1 font-sans text-xs text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-accent/70 hover:text-foreground disabled:pointer-events-none disabled:opacity-45 dark:border-white/15";

interface ActionButtonProps {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}

const ActionButton = ({ label, disabled, onClick, children }: ActionButtonProps) => (
  <button
    type="button"
    aria-label={label}
    disabled={disabled}
    onClick={onClick}
    className={actionButtonClass}
  >
    {children}
    {label}
  </button>
);

export default function SignaturePadActionsDemo() {
  const padRef = useRef<SignaturePadRef>(null);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [empty, setEmpty] = useState(true);
  const refresh = () => {
    const pad = padRef.current;
    if (!pad) return;
    setCanUndo(pad.canUndo());
    setCanRedo(pad.canRedo());
    setEmpty(pad.isEmpty());
  };
  const run = (action: "undo" | "redo" | "clear") => () => {
    padRef.current?.[action]();
    refresh();
  };

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <span className="font-sans text-sm font-medium text-foreground">验收单签字</span>
      <SignaturePad
        ref={padRef}
        className="h-44"
        placeholder="手写签名后可用下方按钮或键盘撤销"
        onStrokeEnd={refresh}
        onValueChange={refresh}
        actions={
          <>
            <ActionButton label="撤销" disabled={!canUndo} onClick={run("undo")}>
              <Undo2 className="size-3.5" aria-hidden="true" />
            </ActionButton>
            <ActionButton label="重做" disabled={!canRedo} onClick={run("redo")}>
              <Redo2 className="size-3.5" aria-hidden="true" />
            </ActionButton>
            <ActionButton label="清空" disabled={empty} onClick={run("clear")}>
              <Trash2 className="size-3.5" aria-hidden="true" />
            </ActionButton>
          </>
        }
      />
      <p className="font-sans text-xs text-muted-foreground">
        快捷键：Cmd/Ctrl+Z 撤销，加 Shift 重做。
      </p>
    </div>
  );
}
