"use client";

import { CheckCircle2, GlobeLock, Plus, Trash2 } from "lucide-react";
import { useId, useState } from "react";
import {
  isValidSettingsSecurityDomain,
  resolveSettingsSecurityDomainLabel,
  resolveSettingsSecurityDomainTone,
} from "./settings-security-screen.a-model.js";
import type {
  SettingsSecurityDomainItem,
  SettingsSecurityScreenLabels,
} from "./settings-security-screen.types.js";
import {
  settingsSecurityBadgeVariants,
  settingsSecurityCardClass,
  settingsSecurityDangerGhostBtnClass,
  settingsSecurityInputClass,
  settingsSecurityPrimaryBtnClass,
  settingsSecuritySecondaryBtnClass,
} from "./settings-security-screen.variants.js";

const SecurityDomainRowActions = ({
  item,
  labels,
  onVerify,
  onRemove,
}: {
  item: SettingsSecurityDomainItem;
  labels: SettingsSecurityScreenLabels;
  onVerify: () => void;
  onRemove: () => void;
}) => (
  <div className="flex shrink-0 items-center gap-2">
    {item.status !== "verified" && (
      <button
        type="button"
        aria-label={labels.verifyDomainAriaLabel(item.domain)}
        onClick={onVerify}
        className={settingsSecuritySecondaryBtnClass}
      >
        <CheckCircle2 className="size-3.5" aria-hidden="true" />
        {labels.verifyDomainAction}
      </button>
    )}
    <button
      type="button"
      aria-label={labels.removeDomainAriaLabel(item.domain)}
      onClick={onRemove}
      className={settingsSecurityDangerGhostBtnClass}
    >
      <Trash2 className="size-3.5" aria-hidden="true" />
      {labels.removeDomainAction}
    </button>
  </div>
);

const SecurityDomainRow = ({
  item,
  labels,
  onVerify,
  onRemove,
}: {
  item: SettingsSecurityDomainItem;
  labels: SettingsSecurityScreenLabels;
  onVerify: () => void;
  onRemove: () => void;
}) => (
  <li
    data-slot="settings-security-domain-row"
    data-domain-id={item.id}
    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-3.5"
  >
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-xs font-semibold text-foreground">{item.domain}</span>
        <span
          className={settingsSecurityBadgeVariants({
            tone: resolveSettingsSecurityDomainTone(item.status),
          })}
        >
          {resolveSettingsSecurityDomainLabel(item.status, labels)}
        </span>
      </div>
      {item.verificationRecord && (
        <div className="flex flex-wrap items-center gap-1 text-[11px] text-muted-foreground">
          <span>{labels.domainRecordPrefix}</span>
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-foreground">
            {item.verificationRecord}
          </code>
        </div>
      )}
      {(item.verifiedAt || item.addedAt) && (
        <span className="text-[11px] text-muted-foreground">{item.verifiedAt ?? item.addedAt}</span>
      )}
    </div>
    <SecurityDomainRowActions item={item} labels={labels} onVerify={onVerify} onRemove={onRemove} />
  </li>
);

const SecurityDomainInputRow = ({
  inputId,
  value,
  labels,
  onChange,
  onAdd,
}: {
  inputId: string;
  value: string;
  labels: SettingsSecurityScreenLabels;
  onChange: (value: string) => void;
  onAdd: () => void;
}) => (
  <div className="flex flex-wrap items-center gap-2">
    <input
      id={inputId}
      type="text"
      value={value}
      placeholder={labels.domainInputPlaceholder}
      onChange={(event) => onChange(event.target.value)}
      className={`${settingsSecurityInputClass} flex-1 font-mono`}
    />
    <button
      type="button"
      data-slot="settings-security-add-domain"
      onClick={onAdd}
      className={settingsSecurityPrimaryBtnClass}
    >
      <Plus className="size-3.5" aria-hidden="true" />
      {labels.addDomainAction}
    </button>
  </div>
);

interface SecurityDomainAddBarProps {
  domains: readonly SettingsSecurityDomainItem[];
  labels: SettingsSecurityScreenLabels;
  onAddDomain: (domain: string) => void;
}

const SecurityDomainAddBar = ({ domains, labels, onAddDomain }: SecurityDomainAddBarProps) => {
  const inputId = useId();
  const [domainInput, setDomainInput] = useState("");
  const [error, setError] = useState("");

  const handleAdd = () => {
    const normalized = domainInput.trim().toLowerCase();
    if (!isValidSettingsSecurityDomain(normalized)) {
      setError(labels.domainInvalidError);
      return;
    }
    if (domains.some((item) => item.domain.toLowerCase() === normalized)) {
      setError(labels.domainDuplicateError);
      return;
    }
    onAddDomain(normalized);
    setDomainInput("");
    setError("");
  };

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-xs font-medium text-foreground">
        {labels.domainInputLabel}
      </label>
      <SecurityDomainInputRow
        inputId={inputId}
        value={domainInput}
        labels={labels}
        onChange={(value) => {
          setDomainInput(value);
          if (error) setError("");
        }}
        onAdd={handleAdd}
      />
      {error && (
        <p role="alert" className="m-0 text-[11px] text-destructive">
          {error}
        </p>
      )}
    </div>
  );
};

export interface SettingsSecurityDomainsSectionProps {
  domains: readonly SettingsSecurityDomainItem[];
  labels: SettingsSecurityScreenLabels;
  onAddDomain: (domain: string) => void;
  onVerifyDomain: (domainId: string) => void;
  onRemoveDomain: (domainId: string) => void;
}

export const SettingsSecurityDomainsSection = ({
  domains,
  labels,
  onAddDomain,
  onVerifyDomain,
  onRemoveDomain,
}: SettingsSecurityDomainsSectionProps) => (
  <section data-slot="settings-security-domains-section" className={settingsSecurityCardClass}>
    <div className="flex items-start gap-2.5">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-info">
        <GlobeLock className="size-4" aria-hidden="true" />
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <h2 className="m-0 text-sm font-semibold text-foreground">{labels.domainsSectionTitle}</h2>
        <p className="m-0 text-xs text-muted-foreground">{labels.domainsSectionDescription}</p>
      </div>
    </div>
    <SecurityDomainAddBar domains={domains} labels={labels} onAddDomain={onAddDomain} />
    {domains.length === 0 ? (
      <p className="m-0 rounded-xl border border-dashed border-border bg-muted/40 p-4 text-center text-xs text-muted-foreground">
        {labels.domainsEmpty}
      </p>
    ) : (
      <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
        {domains.map((item) => (
          <SecurityDomainRow
            key={item.id}
            item={item}
            labels={labels}
            onVerify={() => onVerifyDomain(item.id)}
            onRemove={() => onRemoveDomain(item.id)}
          />
        ))}
      </ul>
    )}
  </section>
);
