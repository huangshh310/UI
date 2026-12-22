import { cn } from "@matt-ui/utils";
import { Check, ChevronRight, Pencil, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import type { ReviewCenterLabels } from "./review-center.types.js";
import {
  rvcBtn,
  rvcBtnPrimary,
  rvcFooter,
  rvcKeycap,
  rvcKeycapPrimary,
} from "./review-center.variants.js";

interface DefaultActionProps {
  disabled: boolean;
  canEdit: boolean;
  canDecide: boolean;
  canSkip: boolean;
  labels: ReviewCenterLabels;
  onApprove: () => void;
  onEdit: () => void;
  onOpenReject: () => void;
  onSkip: () => void;
}

function actionItems(p: DefaultActionProps) {
  const list = p.canDecide
    ? [
        {
          key: "A",
          label: p.labels.approve,
          icon: Check,
          onClick: p.onApprove,
          disabled: p.disabled,
          primary: true,
        },
        {
          key: "E",
          label: p.labels.edit,
          icon: Pencil,
          onClick: p.onEdit,
          disabled: p.disabled || !p.canEdit,
          primary: false,
        },
        {
          key: "R",
          label: p.labels.reject,
          icon: X,
          onClick: p.onOpenReject,
          disabled: p.disabled,
          primary: false,
        },
      ]
    : [];
  if (p.canSkip) {
    list.push({
      key: "S",
      label: p.labels.skip,
      icon: ChevronRight,
      onClick: p.onSkip,
      disabled: p.disabled,
      primary: false,
    });
  }
  return list;
}

function DefaultActions(props: DefaultActionProps) {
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

function EditActions({
  labels,
  onSave,
  onCancel,
}: {
  labels: ReviewCenterLabels;
  onSave: () => void;
  onCancel: () => void;
}) {
  return (
    <>
      <button
        type="button"
        onClick={onSave}
        className={cn(rvcBtn, rvcBtnPrimary, "min-w-0 flex-1 @min-[40rem]/review:flex-none")}
      >
        <Check size={12} aria-hidden="true" />
        <span>{labels.saveAndApprove}</span>
        <kbd className={rvcKeycapPrimary}>⌘↵</kbd>
      </button>
      <button
        type="button"
        onClick={onCancel}
        className={cn(rvcBtn, "min-w-0 flex-1 @min-[40rem]/review:flex-none")}
      >
        <span>{labels.cancel}</span>
        <kbd className={rvcKeycap}>Esc</kbd>
      </button>
    </>
  );
}

function CustomReasonForm({
  labels,
  onReject,
}: {
  labels: ReviewCenterLabels;
  onReject: (reason?: string) => void;
}) {
  const [custom, setCustom] = useState("");
  const submitCustom = (event: FormEvent) => {
    event.preventDefault();
    const note = custom.trim();
    if (note) onReject(note);
  };
  return (
    <form onSubmit={submitCustom} className="flex items-center gap-1.5">
      <input
        type="text"
        value={custom}
        onChange={(event) => setCustom(event.target.value)}
        placeholder={labels.customReasonPlaceholder}
        aria-label={labels.customReasonAriaLabel}
        className="h-7 min-w-0 flex-1 rounded-md border-0 bg-card px-2.5 font-sans text-xs text-card-foreground shadow-xs ring-1 ring-border placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring dark:bg-muted/60"
      />
      <button type="submit" disabled={!custom.trim()} className={rvcBtn}>
        {labels.confirmReject}
      </button>
    </form>
  );
}

interface RejectPickerProps {
  reasons: readonly string[];
  labels: ReviewCenterLabels;
  onReject: (reason?: string) => void;
  onCancel: () => void;
}

function RejectPicker({ reasons, labels, onReject, onCancel }: RejectPickerProps) {
  return (
    <div className="flex w-full flex-col gap-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs text-muted-foreground">{labels.reasonLabel}</span>
        {reasons.map((reason, index) => (
          <button key={reason} type="button" onClick={() => onReject(reason)} className={rvcBtn}>
            <kbd className={rvcKeycap}>{index + 1}</kbd>
            <span>{reason}</span>
          </button>
        ))}
        <button
          type="button"
          onClick={onCancel}
          className="ms-auto cursor-pointer border-0 bg-transparent p-0 font-sans text-xs text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
        >
          Esc
        </button>
      </div>
      <CustomReasonForm labels={labels} onReject={onReject} />
    </div>
  );
}

interface ReviewFooterProps extends DefaultActionProps {
  mode: "view" | "edit" | "reject";
  reasons: readonly string[];
  onSave: () => void;
  onReject: (reason?: string) => void;
  onCancel: () => void;
}

export function ReviewFooter(props: ReviewFooterProps) {
  if (!props.canDecide && !props.canSkip) return null;
  return (
    <footer data-slot="review-center-footer" className={rvcFooter}>
      {props.mode === "edit" && props.canDecide && (
        <EditActions labels={props.labels} onSave={props.onSave} onCancel={props.onCancel} />
      )}
      {props.mode === "reject" && props.canDecide && (
        <RejectPicker
          reasons={props.reasons}
          labels={props.labels}
          onReject={props.onReject}
          onCancel={props.onCancel}
        />
      )}
      {props.mode === "view" && <DefaultActions {...props} />}
    </footer>
  );
}
