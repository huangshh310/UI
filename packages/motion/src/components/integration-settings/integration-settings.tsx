"use client";

import { cn } from "@matt-ui/utils";
import { useMemo, useState } from "react";
import {
  DEFAULT_INTEGRATION_SETTINGS_LABELS,
  DEFAULT_TIME_ZONES,
  generateDemoApiKey,
  getServiceMonogram,
  stripIntegrationProps,
  useDraftModel,
  useKeyCopyFeedback,
  type DraftFields,
} from "./integration-settings.a-helpers.js";
import { ApiKeySection, SiteAddressSection } from "./integration-settings.b-key-domain.js";
import { TimeZoneSection, UnsavedSaveBar } from "./integration-settings.c-timezone-save.js";
import type {
  IntegrationSettingsLabels,
  IntegrationSettingsProps,
} from "./integration-settings.types.js";
import {
  INTEGRATION_SETTINGS_CSS,
  IS_CLS,
  isCollapseGridClass,
  isInnerClass,
  isRootClass,
  isSwitchThumbClass,
  isSwitchTrackClass,
} from "./integration-settings.variants.js";

function useKeyState(
  props: IntegrationSettingsProps,
  disabled: boolean,
  setEdits: React.Dispatch<React.SetStateAction<Partial<DraftFields>>>,
) {
  const [revealed, setRevealed] = useState(false);
  const [freshKey, setFreshKey] = useState(false);
  const [generating, setGenerating] = useState(false);
  const { copied, copy, resetCopied } = useKeyCopyFeedback();
  const onGenerate = async () => {
    if (generating || disabled) return;
    setGenerating(true);
    resetCopied();
    try {
      const nextKey = props.onGenerateKey ? await props.onGenerateKey() : generateDemoApiKey();
      setEdits((prev) => ({ ...prev, apiKey: nextKey }));
      setRevealed(true);
      setFreshKey(true);
    } finally {
      setGenerating(false);
    }
  };
  const resetKeyUi = () => {
    setRevealed(false);
    setFreshKey(false);
    resetCopied();
  };
  return { revealed, setRevealed, freshKey, generating, copied, copy, onGenerate, resetKeyUi };
}

function useIntegrationController(props: IntegrationSettingsProps, timeZones: readonly string[]) {
  const disabled = Boolean(props.disabled);
  const model = useDraftModel(props, timeZones);
  const key = useKeyState(props, disabled, model.setEdits);
  const [saving, setSaving] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const onToggle = () => {
    const next = !model.enabled;
    if (props.values?.enabled === undefined) model.setLocalEnabled(next);
    if (!next) setMenuOpen(false);
    props.onToggle?.(next);
  };
  const onDiscard = () => {
    model.setEdits({});
    setMenuOpen(false);
    key.resetKeyUi();
    props.onDiscard?.();
  };
  const onSave = async () => {
    if (saving || disabled || model.siteInvalid) return;
    setSaving(true);
    try {
      await props.onSave?.({ enabled: model.enabled, ...model.draft });
      model.setSavedBase(model.draft);
      model.setEdits({});
      key.resetKeyUi();
    } finally {
      setSaving(false);
    }
  };
  return { ...model, ...key, disabled, saving, menuOpen, setMenuOpen, onToggle, onDiscard, onSave };
}

type Controller = ReturnType<typeof useIntegrationController>;

interface HeaderProps {
  name: string;
  logo?: React.ReactNode;
  count?: number;
  subtitle?: string;
  enabled: boolean;
  disabled: boolean;
  toggleLabel: string;
  onToggle: () => void;
}

function IntegrationHeader(p: HeaderProps) {
  return (
    <div className={IS_CLS.header} data-slot="is-header">
      <div className={IS_CLS.identity}>
        <div className={IS_CLS.logoBox} aria-hidden="true">
          {p.logo ?? getServiceMonogram(p.name)}
        </div>
        <div className="min-w-0 flex-1">
          <div className={IS_CLS.titleRow}>
            <span className={IS_CLS.name}>{p.name}</span>
            {typeof p.count === "number" ? (
              <span className={IS_CLS.countBadge}>{p.count}</span>
            ) : null}
          </div>
          {p.subtitle ? (
            <p className={IS_CLS.meta} data-slot="is-subtitle">
              {p.subtitle}
            </p>
          ) : null}
        </div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={p.enabled}
        aria-label={p.toggleLabel}
        disabled={p.disabled}
        className={isSwitchTrackClass(p.enabled)}
        onClick={p.onToggle}
      >
        <span className={isSwitchThumbClass(p.enabled)} aria-hidden="true" />
      </button>
    </div>
  );
}

interface BodyProps {
  c: Controller;
  siteHint?: string;
  timeZones: readonly string[];
  labels: IntegrationSettingsLabels;
}

function IntegrationBody({ c, siteHint, timeZones, labels }: BodyProps) {
  const overflowCls = c.enabled && c.menuOpen ? "overflow-visible" : "overflow-hidden";
  return (
    <div className={isCollapseGridClass(c.enabled)} data-slot="is-body-wrap">
      <div
        className={cn("min-h-0", overflowCls)}
        inert={!c.enabled || undefined}
        data-slot="is-body-inner"
      >
        <div className={IS_CLS.bodySections}>
          <ApiKeySection
            apiKey={c.draft.apiKey}
            revealed={c.revealed}
            freshKey={c.freshKey}
            generating={c.generating}
            copied={c.copied}
            disabled={c.disabled}
            labels={labels}
            onGenerate={() => void c.onGenerate()}
            onToggleReveal={() => c.setRevealed((prev) => !prev)}
            onCopy={() => c.copy(c.draft.apiKey)}
          />
          <SiteAddressSection
            value={c.draft.siteUrl}
            valid={c.siteValid}
            invalid={c.siteInvalid}
            siteHint={siteHint}
            disabled={c.disabled}
            labels={labels}
            onChange={(siteUrl) => c.setEdits((prev) => ({ ...prev, siteUrl }))}
          />
          <TimeZoneSection
            value={c.draft.timeZone}
            timeZones={timeZones}
            open={c.menuOpen}
            disabled={c.disabled}
            labels={labels}
            onOpenChange={c.setMenuOpen}
            onSelect={(timeZone) => c.setEdits((prev) => ({ ...prev, timeZone }))}
          />
        </div>
      </div>
    </div>
  );
}

export function IntegrationSettings(props: IntegrationSettingsProps) {
  const timeZones = props.timeZones ?? DEFAULT_TIME_ZONES;
  const surface = props.surface ?? "clean";
  const labels = useMemo(
    () => ({ ...DEFAULT_INTEGRATION_SETTINGS_LABELS, ...props.labels }),
    [props.labels],
  );
  const c = useIntegrationController(props, timeZones);
  return (
    <section
      aria-label={props["aria-label"] ?? props.name}
      data-slot="integration-settings"
      data-surface={surface}
      data-enabled={c.enabled ? "" : undefined}
      className={isRootClass(surface, props.className)}
      {...stripIntegrationProps(props)}
    >
      <style>{INTEGRATION_SETTINGS_CSS}</style>
      <div className={isInnerClass(surface)}>
        <IntegrationHeader
          name={props.name}
          logo={props.logo}
          count={props.count}
          subtitle={c.enabled ? props.meta : labels.paused}
          enabled={c.enabled}
          disabled={c.disabled}
          toggleLabel={labels.toggleLabel}
          onToggle={c.onToggle}
        />
        <IntegrationBody c={c} siteHint={props.siteHint} timeZones={timeZones} labels={labels} />
        <UnsavedSaveBar
          visible={c.enabled && c.dirty}
          saving={c.saving}
          invalid={c.siteInvalid}
          disabled={c.disabled}
          labels={labels}
          onDiscard={c.onDiscard}
          onSave={() => void c.onSave()}
        />
      </div>
    </section>
  );
}
