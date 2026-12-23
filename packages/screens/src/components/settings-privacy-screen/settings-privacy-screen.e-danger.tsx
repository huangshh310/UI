"use client";

import { cn } from "@matt-ui/utils";
import { AlertTriangle, Check, Download, Trash2, X } from "lucide-react";
import { useId } from "react";
import { formatSettingsPrivacyNumber } from "./settings-privacy-screen.a-model.js";
import type {
  SettingsPrivacyDangerZone,
  SettingsPrivacyScreenLabels,
} from "./settings-privacy-screen.types.js";
import {
  settingsPrivacyDangerCardClass,
  settingsPrivacyDangerGhostBtnClass,
  settingsPrivacyDangerSolidBtnClass,
  settingsPrivacySecondaryBtnClass,
} from "./settings-privacy-screen.variants.js";

const PrivacyExportChatsRow = ({
  dangerZone,
  exported,
  labels,
  onExportChats,
}: {
  dangerZone?: SettingsPrivacyDangerZone;
  exported: boolean;
  labels: SettingsPrivacyScreenLabels;
  onExportChats: () => void;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-3.5">
    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
      <span className="text-[13px] font-medium text-foreground">{labels.exportTitle}</span>
      <p className="m-0 text-xs text-muted-foreground">
        {dangerZone?.exportDescription ?? labels.exportDescription}
      </p>
      {exported ? (
        <span className="mt-1 inline-flex w-fit items-center gap-1 rounded-[5px] bg-success/12 px-1.5 py-0.5 text-[11px] font-medium leading-none text-success">
          <Check className="size-3" aria-hidden="true" />
          {labels.exportedHint}
        </span>
      ) : (
        dangerZone?.lastExportAt && (
          <span className="mt-0.5 text-[11px] text-muted-foreground">
            {dangerZone.lastExportAt}
          </span>
        )
      )}
    </div>
    <button
      type="button"
      data-slot="settings-privacy-export-chats"
      onClick={onExportChats}
      className={settingsPrivacySecondaryBtnClass}
    >
      <Download className="size-3.5" aria-hidden="true" />
      {labels.exportAction}
    </button>
  </div>
);

const PrivacyDeleteAllRow = ({
  dangerZone,
  deletedAll,
  labels,
  formatValue,
  onOpenDeleteDialog,
}: {
  dangerZone?: SettingsPrivacyDangerZone;
  deletedAll: boolean;
  labels: SettingsPrivacyScreenLabels;
  formatValue?: (value: number) => string;
  onOpenDeleteDialog: () => void;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-3.5">
    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[13px] font-medium text-foreground">{labels.deleteAllTitle}</span>
        {dangerZone?.totalChatsCount !== undefined && (
          <span className="rounded-[5px] bg-destructive/12 px-1.5 py-0.5 font-mono text-[11px] font-medium leading-none text-destructive">
            {labels.deleteAllCountSuffix(
              formatSettingsPrivacyNumber(dangerZone.totalChatsCount, formatValue),
            )}
          </span>
        )}
      </div>
      <p className="m-0 text-xs text-muted-foreground">
        {dangerZone?.deleteDescription ?? labels.deleteAllDescription}
      </p>
      {deletedAll && (
        <span className="mt-1 inline-flex w-fit items-center rounded-[5px] bg-destructive/12 px-1.5 py-0.5 text-[11px] font-medium leading-none text-destructive">
          {labels.deletedAllHint}
        </span>
      )}
    </div>
    <button
      type="button"
      data-slot="settings-privacy-delete-trigger"
      onClick={onOpenDeleteDialog}
      className={settingsPrivacyDangerGhostBtnClass}
    >
      <Trash2 className="size-3.5" aria-hidden="true" />
      {labels.deleteAllTriggerAction}
    </button>
  </div>
);

export interface SettingsPrivacyDangerSectionProps {
  dangerZone?: SettingsPrivacyDangerZone;
  exported: boolean;
  deletedAll: boolean;
  labels: SettingsPrivacyScreenLabels;
  formatValue?: (value: number) => string;
  onExportChats: () => void;
  onOpenDeleteDialog: () => void;
}

export const SettingsPrivacyDangerSection = ({
  dangerZone,
  exported,
  deletedAll,
  labels,
  formatValue,
  onExportChats,
  onOpenDeleteDialog,
}: SettingsPrivacyDangerSectionProps) => (
  <section data-slot="settings-privacy-danger-section" className="flex min-w-0 flex-col gap-2.5">
    <div className="flex flex-col gap-0.5">
      <h2 className="m-0 text-sm font-semibold text-destructive">{labels.dangerSectionTitle}</h2>
      <p className="m-0 text-xs text-muted-foreground">{labels.dangerSectionDescription}</p>
    </div>
    <div className={cn(settingsPrivacyDangerCardClass, "divide-y divide-border/50")}>
      <PrivacyExportChatsRow
        dangerZone={dangerZone}
        exported={exported}
        labels={labels}
        onExportChats={onExportChats}
      />
      <PrivacyDeleteAllRow
        dangerZone={dangerZone}
        deletedAll={deletedAll}
        labels={labels}
        formatValue={formatValue}
        onOpenDeleteDialog={onOpenDeleteDialog}
      />
    </div>
  </section>
);

const PrivacyDeleteDialogHeader = ({
  titleId,
  labels,
  onClose,
}: {
  titleId: string;
  labels: SettingsPrivacyScreenLabels;
  onClose: () => void;
}) => (
  <div className="flex items-start justify-between gap-2">
    <div className="flex items-center gap-2">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-destructive/12 text-destructive">
        <AlertTriangle className="size-4" aria-hidden="true" />
      </span>
      <h2 id={titleId} className="m-0 text-sm font-semibold text-foreground">
        {labels.deleteDialogTitle}
      </h2>
    </div>
    <button
      type="button"
      aria-label={labels.cancelAction}
      onClick={onClose}
      className="box-border inline-flex size-7 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring motion-reduce:transition-none"
    >
      <X className="size-4" aria-hidden="true" />
    </button>
  </div>
);

const PrivacyDeleteDialogFooter = ({
  matched,
  labels,
  onClose,
  onConfirm,
}: {
  matched: boolean;
  labels: SettingsPrivacyScreenLabels;
  onClose: () => void;
  onConfirm: () => void;
}) => (
  <div className="flex items-center justify-end gap-2">
    <button type="button" onClick={onClose} className={settingsPrivacySecondaryBtnClass}>
      {labels.cancelAction}
    </button>
    <button
      type="button"
      disabled={!matched}
      data-slot="settings-privacy-delete-confirm"
      onClick={onConfirm}
      className={settingsPrivacyDangerSolidBtnClass}
    >
      <Trash2 className="size-3.5" aria-hidden="true" />
      {labels.deleteConfirmAction}
    </button>
  </div>
);

export interface SettingsPrivacyDeleteDialogProps {
  open: boolean;
  confirmPhrase: string;
  confirmInput: string;
  labels: SettingsPrivacyScreenLabels;
  onChangeInput: (value: string) => void;
  onClose: () => void;
  onConfirm: () => void;
}

export const SettingsPrivacyDeleteDialog = ({
  open,
  confirmPhrase,
  confirmInput,
  labels,
  onChangeInput,
  onClose,
  onConfirm,
}: SettingsPrivacyDeleteDialogProps) => {
  const titleId = useId();
  const inputId = useId();
  if (!open) return null;

  return (
    <div className="absolute inset-0 z-(--ui-z-modal) flex items-center justify-center bg-foreground/25 p-4">
      <dialog
        open
        aria-labelledby={titleId}
        data-slot="settings-privacy-delete-dialog"
        className="static m-0 box-border flex w-full max-w-md flex-col gap-4 rounded-2xl border-0 bg-card p-5 text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]"
      >
        <PrivacyDeleteDialogHeader titleId={titleId} labels={labels} onClose={onClose} />
        <p className="m-0 rounded-[10px] bg-secondary/45 px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
          {labels.deleteDialogDescription(confirmPhrase)}
        </p>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={inputId} className="text-xs font-medium text-foreground">
            {labels.deleteConfirmInputLabel}
          </label>
          <input
            id={inputId}
            type="text"
            value={confirmInput}
            placeholder={labels.deleteConfirmPlaceholder(confirmPhrase)}
            onChange={(event) => onChangeInput(event.target.value)}
            className="box-border h-8 w-full rounded-md border-0 bg-card px-2.5 font-mono text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
          />
        </div>
        <PrivacyDeleteDialogFooter
          matched={confirmInput.trim() === confirmPhrase}
          labels={labels}
          onClose={onClose}
          onConfirm={onConfirm}
        />
      </dialog>
    </div>
  );
};
