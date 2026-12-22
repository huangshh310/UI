"use client";

import { AlertTriangle, LogOut, ShieldAlert, X } from "lucide-react";
import { useId } from "react";
import { formatSettingsSecurityNumber } from "./settings-security-screen.a-model.js";
import type {
  SettingsSecurityDangerZone,
  SettingsSecurityScreenLabels,
} from "./settings-security-screen.types.js";
import {
  settingsSecurityDangerCardClass,
  settingsSecurityDangerSolidBtnClass,
  settingsSecurityInputClass,
  settingsSecuritySecondaryBtnClass,
} from "./settings-security-screen.variants.js";

interface SecuritySignOutRowProps {
  dangerZone?: SettingsSecurityDangerZone;
  signedOutAll: boolean;
  labels: SettingsSecurityScreenLabels;
  formatValue?: (value: number) => string;
  onOpenSignOutDialog: () => void;
}

const SecuritySignOutRow = (props: SecuritySignOutRowProps) => {
  const activeCount = props.signedOutAll ? 0 : props.dangerZone?.activeSessionsCount;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive bg-destructive/12 p-3.5">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-foreground">
            {props.labels.signOutAllTitle}
          </span>
          {activeCount !== undefined && (
            <span className="rounded-full bg-card px-2 py-0.5 font-mono text-[11px] text-destructive">
              {props.labels.signOutAllSessionsBadge(
                formatSettingsSecurityNumber(activeCount, props.formatValue),
              )}
            </span>
          )}
        </div>
        <p className="m-0 text-xs text-muted-foreground">
          {props.dangerZone?.description ?? props.labels.signOutAllDescription}
        </p>
        {props.signedOutAll ? (
          <span className="mt-0.5 text-[11px] font-medium text-destructive">
            {props.labels.signedOutAllHint}
          </span>
        ) : (
          props.dangerZone?.lastSignOutAllAt && (
            <span className="mt-0.5 text-[11px] text-muted-foreground">
              {props.dangerZone.lastSignOutAllAt}
            </span>
          )
        )}
      </div>
      <button
        type="button"
        data-slot="settings-security-signout-trigger"
        onClick={props.onOpenSignOutDialog}
        className={settingsSecurityDangerSolidBtnClass}
      >
        <LogOut className="size-3.5" aria-hidden="true" />
        {props.labels.signOutAllTriggerAction}
      </button>
    </div>
  );
};

export interface SettingsSecurityDangerSectionProps {
  dangerZone?: SettingsSecurityDangerZone;
  signedOutAll: boolean;
  labels: SettingsSecurityScreenLabels;
  formatValue?: (value: number) => string;
  onOpenSignOutDialog: () => void;
}

export const SettingsSecurityDangerSection = ({
  dangerZone,
  signedOutAll,
  labels,
  formatValue,
  onOpenSignOutDialog,
}: SettingsSecurityDangerSectionProps) => (
  <section data-slot="settings-security-danger-section" className={settingsSecurityDangerCardClass}>
    <div className="flex items-start gap-2.5">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-destructive/12 text-destructive">
        <ShieldAlert className="size-4" aria-hidden="true" />
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <h2 className="m-0 text-sm font-semibold text-destructive">{labels.dangerSectionTitle}</h2>
        <p className="m-0 text-xs text-muted-foreground">{labels.dangerSectionDescription}</p>
      </div>
    </div>
    <SecuritySignOutRow
      dangerZone={dangerZone}
      signedOutAll={signedOutAll}
      labels={labels}
      formatValue={formatValue}
      onOpenSignOutDialog={onOpenSignOutDialog}
    />
  </section>
);

const SecuritySignOutDialogHeader = ({
  titleId,
  labels,
  onClose,
}: {
  titleId: string;
  labels: SettingsSecurityScreenLabels;
  onClose: () => void;
}) => (
  <div className="flex items-start justify-between gap-2">
    <div className="flex items-center gap-2">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-destructive/12 text-destructive">
        <AlertTriangle className="size-4" aria-hidden="true" />
      </span>
      <h2 id={titleId} className="m-0 text-sm font-semibold text-foreground">
        {labels.signOutDialogTitle}
      </h2>
    </div>
    <button
      type="button"
      aria-label={labels.cancelAction}
      onClick={onClose}
      className="box-border inline-flex size-7 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
    >
      <X className="size-4" aria-hidden="true" />
    </button>
  </div>
);

const SecuritySignOutDialogFooter = ({
  matched,
  labels,
  onClose,
  onConfirm,
}: {
  matched: boolean;
  labels: SettingsSecurityScreenLabels;
  onClose: () => void;
  onConfirm: () => void;
}) => (
  <div className="flex items-center justify-end gap-2">
    <button type="button" onClick={onClose} className={settingsSecuritySecondaryBtnClass}>
      {labels.cancelAction}
    </button>
    <button
      type="button"
      disabled={!matched}
      data-slot="settings-security-signout-confirm"
      onClick={onConfirm}
      className={settingsSecurityDangerSolidBtnClass}
    >
      <LogOut className="size-3.5" aria-hidden="true" />
      {labels.signOutConfirmAction}
    </button>
  </div>
);

export interface SettingsSecuritySignOutDialogProps {
  open: boolean;
  confirmPhrase: string;
  confirmInput: string;
  labels: SettingsSecurityScreenLabels;
  onChangeInput: (value: string) => void;
  onClose: () => void;
  onConfirm: () => void;
}

export const SettingsSecuritySignOutDialog = ({
  open,
  confirmPhrase,
  confirmInput,
  labels,
  onChangeInput,
  onClose,
  onConfirm,
}: SettingsSecuritySignOutDialogProps) => {
  const titleId = useId();
  const inputId = useId();
  if (!open) return null;

  return (
    <div className="absolute inset-0 z-(--ui-z-modal) flex items-center justify-center bg-foreground/20 p-4">
      <dialog
        open
        aria-labelledby={titleId}
        data-slot="settings-security-signout-dialog"
        className="static m-0 box-border flex w-full max-w-md flex-col gap-4 rounded-2xl border border-border bg-card p-5 text-foreground shadow-lg"
      >
        <SecuritySignOutDialogHeader titleId={titleId} labels={labels} onClose={onClose} />
        <p className="m-0 text-xs leading-relaxed text-muted-foreground">
          {labels.signOutDialogDescription(confirmPhrase)}
        </p>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={inputId} className="text-xs font-medium text-foreground">
            {labels.signOutConfirmInputLabel}
          </label>
          <input
            id={inputId}
            type="text"
            value={confirmInput}
            placeholder={labels.signOutConfirmPlaceholder(confirmPhrase)}
            onChange={(event) => onChangeInput(event.target.value)}
            className={`${settingsSecurityInputClass} font-mono`}
          />
        </div>
        <SecuritySignOutDialogFooter
          matched={confirmInput.trim() === confirmPhrase}
          labels={labels}
          onClose={onClose}
          onConfirm={onConfirm}
        />
      </dialog>
    </div>
  );
};
