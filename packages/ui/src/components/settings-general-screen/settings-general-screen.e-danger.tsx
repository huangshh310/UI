"use client";

import { AlertTriangle, ShieldAlert, Trash2 } from "lucide-react";
import { useId, useState } from "react";
import type {
  SettingsGeneralDangerZone,
  SettingsGeneralScreenLabels,
} from "./settings-general-screen.types.js";
import {
  settingsGeneralDangerCardClass,
  settingsGeneralDangerSolidBtnClass,
  settingsGeneralInputClass,
} from "./settings-general-screen.variants.js";

export interface SettingsGeneralDangerSectionProps {
  dangerZone?: SettingsGeneralDangerZone;
  targetWorkspaceName: string;
  deleted: boolean;
  labels: SettingsGeneralScreenLabels;
  onDeleteWorkspace: (workspaceName: string) => void;
}

const GeneralDangerInputRow = ({
  targetName,
  confirmInput,
  deleted,
  disabled,
  labels,
  onChangeInput,
  onDelete,
}: {
  targetName: string;
  confirmInput: string;
  deleted: boolean;
  disabled: boolean;
  labels: SettingsGeneralScreenLabels;
  onChangeInput: (value: string) => void;
  onDelete: () => void;
}) => {
  const inputId = useId();
  return (
    <div className="flex flex-col gap-2 @[560px]:flex-row @[560px]:items-end">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <label htmlFor={inputId} className="text-xs font-medium text-foreground">
          {labels.deleteConfirmInputLabel}
        </label>
        <input
          id={inputId}
          type="text"
          value={confirmInput}
          disabled={deleted}
          placeholder={labels.deleteConfirmPlaceholder(targetName)}
          onChange={(event) => onChangeInput(event.target.value)}
          className={settingsGeneralInputClass}
        />
      </div>
      <button
        type="button"
        disabled={disabled}
        data-slot="settings-general-delete-workspace"
        onClick={onDelete}
        className={settingsGeneralDangerSolidBtnClass}
      >
        <Trash2 className="size-3.5" aria-hidden="true" />
        {labels.deleteWorkspaceAction}
      </button>
    </div>
  );
};

const GeneralDangerConfirmBox = ({
  targetName,
  confirmInput,
  deleted,
  labels,
  onChangeInput,
  onDelete,
}: {
  targetName: string;
  confirmInput: string;
  deleted: boolean;
  labels: SettingsGeneralScreenLabels;
  onChangeInput: (value: string) => void;
  onDelete: () => void;
}) => {
  const disabled = deleted || targetName.length === 0 || confirmInput.trim() !== targetName;

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-destructive bg-destructive/12 p-4">
      <div className="flex flex-col gap-1">
        <span className="text-xs font-semibold text-foreground">{labels.deleteWorkspaceTitle}</span>
        <p className="m-0 text-xs text-muted-foreground">{labels.deleteConfirmHint(targetName)}</p>
      </div>
      <GeneralDangerInputRow
        targetName={targetName}
        confirmInput={confirmInput}
        deleted={deleted}
        disabled={disabled}
        labels={labels}
        onChangeInput={onChangeInput}
        onDelete={onDelete}
      />
      {deleted && (
        <span className="text-xs font-medium text-destructive">{labels.deletedWorkspaceHint}</span>
      )}
    </div>
  );
};

export const SettingsGeneralDangerSection = ({
  dangerZone,
  targetWorkspaceName,
  deleted,
  labels,
  onDeleteWorkspace,
}: SettingsGeneralDangerSectionProps) => {
  const [confirmInput, setConfirmInput] = useState("");
  const targetName = (dangerZone?.confirmTargetName ?? targetWorkspaceName).trim();
  if (!dangerZone && !targetName) return null;
  const consequences = dangerZone?.consequences ?? [];

  return (
    <section data-slot="settings-general-danger-section" className={settingsGeneralDangerCardClass}>
      <div className="flex items-start gap-2.5">
        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-destructive/12 text-destructive">
          <ShieldAlert className="size-4" aria-hidden="true" />
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="m-0 text-sm font-semibold text-destructive">
            {labels.dangerSectionTitle}
          </h2>
          <p className="m-0 text-xs text-muted-foreground">
            {dangerZone?.description ?? labels.dangerSectionDescription}
          </p>
        </div>
      </div>
      {consequences.length > 0 && (
        <ul className="m-0 flex list-none flex-col gap-1.5 rounded-xl border border-border bg-background px-3.5 py-3 text-xs text-muted-foreground">
          {consequences.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <AlertTriangle
                className="mt-0.5 size-3.5 shrink-0 text-destructive"
                aria-hidden="true"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
      <GeneralDangerConfirmBox
        targetName={targetName}
        confirmInput={confirmInput}
        deleted={deleted}
        labels={labels}
        onChangeInput={setConfirmInput}
        onDelete={() => onDeleteWorkspace(targetName)}
      />
    </section>
  );
};
