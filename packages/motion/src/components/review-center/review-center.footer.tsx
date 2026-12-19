import { cn } from "@matt-ui/utils";
import { Check, ChevronRight, Pencil, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import {
  rvcBtn,
  rvcBtnPrimary,
  rvcFooter,
  rvcKeycap,
  rvcKeycapPrimary,
} from "./review-center.variants.js";

function actionItems(props: {
  disabled: boolean;
  canEdit: boolean;
  onApprove: () => void;
  onEdit: () => void;
  onOpenReject: () => void;
  onSkip: () => void;
}) {
  return [
    {
      key: "A",
      label: "批准",
      icon: Check,
      onClick: props.onApprove,
      disabled: props.disabled,
      primary: true,
    },
    {
      key: "E",
      label: "编辑",
      icon: Pencil,
      onClick: props.onEdit,
      disabled: props.disabled || !props.canEdit,
      primary: false,
    },
    {
      key: "R",
      label: "拒绝",
      icon: X,
      onClick: props.onOpenReject,
      disabled: props.disabled,
      primary: false,
    },
    {
      key: "S",
      label: "跳过",
      icon: ChevronRight,
      onClick: props.onSkip,
      disabled: props.disabled,
      primary: false,
    },
  ];
}

function DefaultActions(props: {
  disabled: boolean;
  canEdit: boolean;
  onApprove: () => void;
  onEdit: () => void;
  onOpenReject: () => void;
  onSkip: () => void;
}) {
  return (
    <>
      {actionItems(props).map(({ key, label, icon: Icon, onClick, disabled, primary }) => (
        <button
          key={key}
          type="button"
          disabled={disabled}
          onClick={onClick}
          className={cn(
            rvcBtn,
            primary && rvcBtnPrimary,
            "min-w-0 flex-1 @min-[40rem]/review:flex-none",
          )}
        >
          <Icon size={12} aria-hidden="true" className="hidden @min-[26.25rem]/review:inline" />
          <span>{label}</span>
          <kbd className={primary ? rvcKeycapPrimary : rvcKeycap}>{key}</kbd>
        </button>
      ))}
    </>
  );
}

function EditActions({ onSave, onCancel }: { onSave: () => void; onCancel: () => void }) {
  return (
    <>
      <button
        type="button"
        onClick={onSave}
        className={cn(rvcBtn, rvcBtnPrimary, "min-w-0 flex-1 @min-[40rem]/review:flex-none")}
      >
        <Check size={12} aria-hidden="true" />
        <span>修改后批准</span>
        <kbd className={rvcKeycapPrimary}>⌘↵</kbd>
      </button>
      <button
        type="button"
        onClick={onCancel}
        className={cn(rvcBtn, "min-w-0 flex-1 @min-[40rem]/review:flex-none")}
      >
        <span>取消</span>
        <kbd className={rvcKeycap}>Esc</kbd>
      </button>
    </>
  );
}

function RejectPicker({
  reasons,
  onReject,
  onCancel,
}: {
  reasons: readonly string[];
  onReject: (reason?: string) => void;
  onCancel: () => void;
}) {
  const [custom, setCustom] = useState("");
  const submitCustom = (event: FormEvent) => {
    event.preventDefault();
    const note = custom.trim();
    if (note) onReject(note);
  };
  return (
    <div className="flex w-full flex-col gap-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs text-muted-foreground">原因</span>
        {reasons.map((reason, index) => (
          <button key={reason} type="button" onClick={() => onReject(reason)} className={rvcBtn}>
            <kbd className={rvcKeycap}>{index + 1}</kbd>
            <span>{reason}</span>
          </button>
        ))}
        <button
          type="button"
          onClick={onCancel}
          className="ms-auto cursor-pointer border-0 bg-transparent p-0 font-sans text-xs text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          Esc
        </button>
      </div>
      <form onSubmit={submitCustom} className="flex items-center gap-1.5">
        <input
          type="text"
          value={custom}
          onChange={(event) => setCustom(event.target.value)}
          placeholder="或输入自定义拒绝原因…"
          aria-label="自定义拒绝原因"
          className="h-7 min-w-0 flex-1 rounded-md border-0 bg-card px-2.5 font-sans text-xs text-card-foreground shadow-xs ring-1 ring-border placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring dark:bg-muted/60"
        />
        <button type="submit" disabled={!custom.trim()} className={rvcBtn}>
          确认拒绝
        </button>
      </form>
    </div>
  );
}

export function ReviewFooter(props: {
  mode: "view" | "edit" | "reject";
  disabled: boolean;
  canEdit: boolean;
  reasons: readonly string[];
  onApprove: () => void;
  onEdit: () => void;
  onSave: () => void;
  onOpenReject: () => void;
  onReject: (reason?: string) => void;
  onSkip: () => void;
  onCancel: () => void;
}) {
  return (
    <footer className={rvcFooter}>
      {props.mode === "edit" && <EditActions onSave={props.onSave} onCancel={props.onCancel} />}
      {props.mode === "reject" && (
        <RejectPicker reasons={props.reasons} onReject={props.onReject} onCancel={props.onCancel} />
      )}
      {props.mode === "view" && (
        <DefaultActions
          disabled={props.disabled}
          canEdit={props.canEdit}
          onApprove={props.onApprove}
          onEdit={props.onEdit}
          onOpenReject={props.onOpenReject}
          onSkip={props.onSkip}
        />
      )}
    </footer>
  );
}
