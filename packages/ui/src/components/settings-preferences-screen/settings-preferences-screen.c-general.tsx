"use client";

import { Check, Cpu, Monitor, Moon, Sparkles, Sun } from "lucide-react";
import { useId } from "react";
import {
  getSettingsPreferencesThemeLabel,
  SETTINGS_PREFERENCES_THEME_MODES,
} from "./settings-preferences-screen.a-model.js";
import type {
  SettingsPreferencesLanguageOption,
  SettingsPreferencesModelOption,
  SettingsPreferencesScreenLabels,
  SettingsPreferencesThemeMode,
} from "./settings-preferences-screen.types.js";
import {
  settingsPreferencesCardClass,
  settingsPreferencesModelCardVariants,
  settingsPreferencesThemeBtnVariants,
} from "./settings-preferences-screen.variants.js";

const renderPrefThemeIcon = (mode: SettingsPreferencesThemeMode) => {
  if (mode === "light") return <Sun className="size-3.5" aria-hidden="true" />;
  if (mode === "dark") return <Moon className="size-3.5" aria-hidden="true" />;
  return <Monitor className="size-3.5" aria-hidden="true" />;
};

const PrefModelStatusBadge = ({
  selected,
  isAuto,
  labels,
}: {
  selected: boolean;
  isAuto?: boolean;
  labels: SettingsPreferencesScreenLabels;
}) => {
  if (selected) {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-success/12 px-2 py-0.5 text-[11px] font-medium text-success">
        <Check className="size-3" aria-hidden="true" />
        {labels.modelActiveBadge}
      </span>
    );
  }
  if (!isAuto) return null;
  return (
    <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-info">
      {labels.autoRouteBadge}
    </span>
  );
};

const SettingsPreferencesModelCard = ({
  model,
  selected,
  labels,
  onSelect,
}: {
  model: SettingsPreferencesModelOption;
  selected: boolean;
  labels: SettingsPreferencesScreenLabels;
  onSelect: () => void;
}) => (
  <button
    type="button"
    data-slot="settings-preferences-model-option"
    data-model-id={model.id}
    aria-pressed={selected}
    onClick={onSelect}
    className={settingsPreferencesModelCardVariants({ selected })}
  >
    <div className="flex w-full items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-1.5">
        {model.isAuto ? (
          <Sparkles className="size-3.5 shrink-0 text-info" aria-hidden="true" />
        ) : (
          <Cpu className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        )}
        <span className="truncate text-xs font-semibold text-foreground">{model.name}</span>
      </div>
      <PrefModelStatusBadge selected={selected} isAuto={model.isAuto} labels={labels} />
    </div>
    {model.description && <p className="m-0 text-xs text-muted-foreground">{model.description}</p>}
    {(model.badge || model.latencyHint) && (
      <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
        {model.badge && (
          <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium text-foreground">
            {model.badge}
          </span>
        )}
        {model.latencyHint && (
          <span className="font-mono text-[11px] text-muted-foreground">{model.latencyHint}</span>
        )}
      </div>
    )}
  </button>
);

export interface SettingsPreferencesModelSectionProps {
  models: readonly SettingsPreferencesModelOption[];
  selectedModelId: string;
  labels: SettingsPreferencesScreenLabels;
  onSelectModel: (modelId: string) => void;
}

export const SettingsPreferencesModelSection = ({
  models,
  selectedModelId,
  labels,
  onSelectModel,
}: SettingsPreferencesModelSectionProps) => {
  if (models.length === 0) return null;

  return (
    <section
      data-slot="settings-preferences-model-section"
      className={settingsPreferencesCardClass}
    >
      <div className="flex flex-col gap-0.5">
        <h2 className="m-0 text-sm font-semibold text-foreground">{labels.modelSectionTitle}</h2>
        <p className="m-0 text-xs text-muted-foreground">{labels.modelSectionDescription}</p>
      </div>
      <fieldset className="m-0 grid grid-cols-1 gap-2.5 border-0 p-0 @[620px]:grid-cols-2">
        <legend className="sr-only">{labels.modelGroupLabel}</legend>
        {models.map((model) => (
          <SettingsPreferencesModelCard
            key={model.id}
            model={model}
            selected={model.id === selectedModelId}
            labels={labels}
            onSelect={() => onSelectModel(model.id)}
          />
        ))}
      </fieldset>
    </section>
  );
};

const PrefLanguageSelectField = ({
  languages,
  selectedLanguageId,
  label,
  onSelectLanguage,
}: {
  languages: readonly SettingsPreferencesLanguageOption[];
  selectedLanguageId: string;
  label: string;
  onSelectLanguage: (languageId: string) => void;
}) => {
  const selectId = useId();
  if (languages.length === 0) return null;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={selectId} className="text-xs font-medium text-foreground">
        {label}
      </label>
      <select
        id={selectId}
        value={selectedLanguageId}
        onChange={(event) => onSelectLanguage(event.target.value)}
        className="box-border h-9 w-full cursor-pointer rounded-lg border border-border shadow-xs bg-background px-2.5 text-xs font-medium text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {languages.map((lang) => (
          <option key={lang.id} value={lang.id}>
            {lang.nativeLabel ? `${lang.label} · ${lang.nativeLabel}` : lang.label}
          </option>
        ))}
      </select>
    </div>
  );
};

const PrefThemeModeField = ({
  themeMode,
  labels,
  onChangeThemeMode,
}: {
  themeMode: SettingsPreferencesThemeMode;
  labels: SettingsPreferencesScreenLabels;
  onChangeThemeMode: (mode: SettingsPreferencesThemeMode) => void;
}) => (
  <div className="flex flex-col gap-1.5">
    <span className="text-xs font-medium text-foreground">{labels.themeGroupLabel}</span>
    <fieldset
      data-slot="settings-preferences-theme-group"
      className="m-0 flex items-center gap-1 rounded-xl border border-border bg-muted p-1"
    >
      <legend className="sr-only">{labels.themeGroupLabel}</legend>
      {SETTINGS_PREFERENCES_THEME_MODES.map((mode) => {
        const isActive = mode === themeMode;
        return (
          <button
            key={mode}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChangeThemeMode(mode)}
            className={settingsPreferencesThemeBtnVariants({ active: isActive })}
          >
            {renderPrefThemeIcon(mode)}
            <span>{getSettingsPreferencesThemeLabel(mode, labels)}</span>
          </button>
        );
      })}
    </fieldset>
  </div>
);

export interface SettingsPreferencesAppearanceSectionProps {
  languages: readonly SettingsPreferencesLanguageOption[];
  selectedLanguageId: string;
  themeMode: SettingsPreferencesThemeMode;
  labels: SettingsPreferencesScreenLabels;
  onSelectLanguage: (languageId: string) => void;
  onChangeThemeMode: (mode: SettingsPreferencesThemeMode) => void;
}

export const SettingsPreferencesAppearanceSection = ({
  languages,
  selectedLanguageId,
  themeMode,
  labels,
  onSelectLanguage,
  onChangeThemeMode,
}: SettingsPreferencesAppearanceSectionProps) => (
  <section
    data-slot="settings-preferences-appearance-section"
    className={settingsPreferencesCardClass}
  >
    <div className="flex flex-col gap-0.5">
      <h2 className="m-0 text-sm font-semibold text-foreground">{labels.appearanceSectionTitle}</h2>
      <p className="m-0 text-xs text-muted-foreground">{labels.appearanceSectionDescription}</p>
    </div>
    <div className="grid grid-cols-1 gap-4 @[620px]:grid-cols-2">
      <PrefLanguageSelectField
        languages={languages}
        selectedLanguageId={selectedLanguageId}
        label={labels.languageLabel}
        onSelectLanguage={onSelectLanguage}
      />
      <PrefThemeModeField
        themeMode={themeMode}
        labels={labels}
        onChangeThemeMode={onChangeThemeMode}
      />
    </div>
  </section>
);
