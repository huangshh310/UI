"use client";

import { cn } from "@matt-ui/utils";
import { Check, Globe } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import {
  isValidSettingsGeneralSlug,
  normalizeSettingsGeneralMonogram,
} from "./settings-general-screen.a-model.js";
import type {
  SettingsGeneralScreenLabels,
  SettingsGeneralWorkspacePayload,
  SettingsGeneralWorkspaceProfile,
} from "./settings-general-screen.types.js";
import {
  settingsGeneralCardClass,
  settingsGeneralInputClass,
  settingsGeneralPrimaryBtnClass,
  settingsGeneralRowClass,
} from "./settings-general-screen.variants.js";

const GeneralWorkspaceMonogramRow = ({
  monogram,
  workspaceName,
  labels,
  onChange,
}: {
  monogram: string;
  workspaceName: string;
  labels: SettingsGeneralScreenLabels;
  onChange: (value: string) => void;
}) => {
  const inputId = useId();
  const preview = normalizeSettingsGeneralMonogram(monogram, workspaceName);

  return (
    <div className={settingsGeneralRowClass}>
      <div className="flex flex-col gap-0.5">
        <label htmlFor={inputId} className="text-xs font-medium text-foreground">
          {labels.monogramFieldLabel}
        </label>
        <p className="m-0 text-[11px] text-muted-foreground">{labels.monogramFieldHint}</p>
      </div>
      <div className="flex items-center gap-3">
        <span
          data-slot="settings-general-monogram-preview"
          aria-hidden="true"
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary font-mono text-xs font-semibold text-primary-foreground"
        >
          {preview}
        </span>
        <input
          id={inputId}
          type="text"
          maxLength={2}
          value={monogram}
          placeholder={labels.monogramPlaceholder}
          onChange={(event) => onChange(event.target.value)}
          className={cn(settingsGeneralInputClass, "max-w-36 font-mono uppercase")}
        />
      </div>
    </div>
  );
};

const GeneralWorkspaceNameRow = ({
  name,
  labels,
  onChange,
}: {
  name: string;
  labels: SettingsGeneralScreenLabels;
  onChange: (value: string) => void;
}) => {
  const inputId = useId();
  return (
    <div className={settingsGeneralRowClass}>
      <div className="flex flex-col gap-0.5">
        <label htmlFor={inputId} className="text-xs font-medium text-foreground">
          {labels.workspaceNameFieldLabel}
        </label>
        <p className="m-0 text-[11px] text-muted-foreground">{labels.workspaceNameFieldHint}</p>
      </div>
      <input
        id={inputId}
        type="text"
        value={name}
        placeholder={labels.workspaceNamePlaceholder}
        onChange={(event) => onChange(event.target.value)}
        className={settingsGeneralInputClass}
      />
    </div>
  );
};

const GeneralWorkspaceSlugRow = ({
  slug,
  urlPrefix,
  labels,
  onChange,
}: {
  slug: string;
  urlPrefix: string;
  labels: SettingsGeneralScreenLabels;
  onChange: (value: string) => void;
}) => {
  const inputId = useId();
  return (
    <div className={settingsGeneralRowClass}>
      <div className="flex flex-col gap-0.5">
        <label htmlFor={inputId} className="text-xs font-medium text-foreground">
          {labels.workspaceSlugFieldLabel}
        </label>
        <p className="m-0 text-[11px] text-muted-foreground">{labels.workspaceSlugFieldHint}</p>
      </div>
      <div className="flex flex-col gap-1.5">
        <div className="flex min-w-0 items-center overflow-hidden rounded-md bg-card shadow-[0_0_0_0.5px_var(--ui-border)] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring">
          <span className="inline-flex h-8 shrink-0 items-center gap-1 border-r border-border/50 bg-secondary/45 px-2.5 font-mono text-[11px] text-muted-foreground">
            <Globe className="size-3 shrink-0" aria-hidden="true" />
            {urlPrefix}
          </span>
          <input
            id={inputId}
            type="text"
            value={slug}
            placeholder={labels.workspaceSlugPlaceholder}
            onChange={(event) => onChange(event.target.value)}
            className="box-border h-8 min-w-0 flex-1 border-0 bg-transparent px-2.5 font-mono text-xs text-foreground outline-none placeholder:text-muted-foreground"
          />
        </div>
        <span className="font-mono text-[11px] text-muted-foreground">
          {labels.workspaceUrlPreviewLabel}：{urlPrefix}
          {slug.trim() || labels.workspaceSlugPlaceholder}
        </span>
      </div>
    </div>
  );
};

const validateGeneralWorkspaceInput = (
  name: string,
  slug: string,
  labels: SettingsGeneralScreenLabels,
): string => {
  if (!name.trim()) return labels.workspaceNameRequiredError;
  if (!isValidSettingsGeneralSlug(slug)) return labels.workspaceSlugInvalidError;
  return "";
};

const useGeneralWorkspaceForm = (
  workspace: SettingsGeneralWorkspaceProfile | undefined,
  labels: SettingsGeneralScreenLabels,
  onSaveWorkspace: (payload: SettingsGeneralWorkspacePayload) => void,
) => {
  const [monogram, setMonogram] = useState(workspace?.monogram ?? "");
  const [name, setName] = useState(workspace?.name ?? "");
  const [slug, setSlug] = useState(workspace?.slug ?? "");
  const [saved, setSaved] = useState(false);
  const [validationError, setValidationError] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const error = validateGeneralWorkspaceInput(name, slug, labels);
    if (error) {
      setValidationError(error);
      setSaved(false);
      return;
    }
    const trimmedName = name.trim();
    const normalizedMonogram = normalizeSettingsGeneralMonogram(monogram, trimmedName);
    setValidationError("");
    setMonogram(normalizedMonogram);
    onSaveWorkspace({ monogram: normalizedMonogram, name: trimmedName, slug: slug.trim() });
    setSaved(true);
  };

  const resetFeedback = () => {
    setSaved(false);
    setValidationError("");
  };

  return {
    monogram,
    name,
    slug,
    saved,
    validationError,
    setMonogram: (value: string) => {
      setMonogram(value);
      setSaved(false);
    },
    setName: (value: string) => {
      setName(value);
      resetFeedback();
    },
    setSlug: (value: string) => {
      setSlug(value);
      resetFeedback();
    },
    handleSubmit,
  };
};

const GeneralWorkspaceSectionHeader = ({ labels }: { labels: SettingsGeneralScreenLabels }) => (
  <div className="flex flex-col gap-0.5">
    <h2 className="m-0 text-sm font-semibold text-foreground">{labels.workspaceSectionTitle}</h2>
    <p className="m-0 text-xs text-muted-foreground">{labels.workspaceSectionDescription}</p>
  </div>
);

const GeneralWorkspaceFooter = ({
  validationError,
  saved,
  labels,
}: {
  validationError: string;
  saved: boolean;
  labels: SettingsGeneralScreenLabels;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/50 px-4 py-3">
    <div className="min-h-4 text-xs">
      {validationError && (
        <span role="alert" className="text-destructive">
          {validationError}
        </span>
      )}
      {!validationError && saved && (
        <span className="inline-flex items-center gap-1 text-success">
          <Check className="size-3.5" aria-hidden="true" />
          {labels.workspaceSavedHint}
        </span>
      )}
    </div>
    <button
      type="submit"
      data-slot="settings-general-save-workspace"
      className={settingsGeneralPrimaryBtnClass}
    >
      {labels.saveWorkspaceAction}
    </button>
  </div>
);

export interface SettingsGeneralWorkspaceSectionProps {
  workspace?: SettingsGeneralWorkspaceProfile;
  labels: SettingsGeneralScreenLabels;
  onSaveWorkspace: (payload: SettingsGeneralWorkspacePayload) => void;
}

export const SettingsGeneralWorkspaceSection = ({
  workspace,
  labels,
  onSaveWorkspace,
}: SettingsGeneralWorkspaceSectionProps) => {
  const form = useGeneralWorkspaceForm(workspace, labels, onSaveWorkspace);
  if (!workspace) return null;
  const urlPrefix = workspace.urlPrefix ?? "https://app.nova.example/";

  return (
    <section
      data-slot="settings-general-workspace-section"
      className="flex min-w-0 flex-col gap-2.5"
    >
      <GeneralWorkspaceSectionHeader labels={labels} />
      <form onSubmit={form.handleSubmit} className={settingsGeneralCardClass}>
        <fieldset className="m-0 flex flex-col divide-y divide-border/50 border-0 p-0">
          <legend className="sr-only">{labels.workspaceFieldsetLegend}</legend>
          <GeneralWorkspaceMonogramRow
            monogram={form.monogram}
            workspaceName={form.name}
            labels={labels}
            onChange={form.setMonogram}
          />
          <GeneralWorkspaceNameRow name={form.name} labels={labels} onChange={form.setName} />
          <GeneralWorkspaceSlugRow
            slug={form.slug}
            urlPrefix={urlPrefix}
            labels={labels}
            onChange={form.setSlug}
          />
        </fieldset>
        <GeneralWorkspaceFooter
          validationError={form.validationError}
          saved={form.saved}
          labels={labels}
        />
      </form>
    </section>
  );
};
