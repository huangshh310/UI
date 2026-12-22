"use client";

import { KeyRound, Network, Plus, Trash2 } from "lucide-react";
import { useId, useState } from "react";
import { isValidSettingsSecurityCidr } from "./settings-security-screen.a-model.js";
import type {
  SettingsSecurityAddIpRulePayload,
  SettingsSecurityIpRuleItem,
  SettingsSecurityPolicyItem,
  SettingsSecurityScreenLabels,
} from "./settings-security-screen.types.js";
import {
  settingsSecurityBadgeVariants,
  settingsSecurityCardClass,
  settingsSecurityDangerGhostBtnClass,
  settingsSecurityInputClass,
  settingsSecurityPrimaryBtnClass,
  settingsSecuritySwitchThumbVariants,
  settingsSecuritySwitchTrackVariants,
} from "./settings-security-screen.variants.js";

const SecurityPolicyRow = ({
  policy,
  labels,
  onToggle,
}: {
  policy: SettingsSecurityPolicyItem;
  labels: SettingsSecurityScreenLabels;
  onToggle: () => void;
}) => (
  <li
    data-slot="settings-security-policy-row"
    data-policy-id={policy.id}
    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-3.5"
  >
    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-foreground">{policy.title}</span>
        {policy.providerLabel && (
          <span className={settingsSecurityBadgeVariants({ tone: "muted" })}>
            {policy.providerLabel}
          </span>
        )}
        {policy.badge && (
          <span className={settingsSecurityBadgeVariants({ tone: "success" })}>{policy.badge}</span>
        )}
      </div>
      {policy.description && (
        <p className="m-0 text-xs text-muted-foreground">{policy.description}</p>
      )}
    </div>
    <div className="flex shrink-0 items-center gap-2">
      <span className="text-[11px] text-muted-foreground">
        {policy.enabled ? labels.policyEnabledLabel : labels.policyDisabledLabel}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={policy.enabled}
        aria-label={labels.policyToggleAriaLabel(policy.title)}
        onClick={onToggle}
        className={settingsSecuritySwitchTrackVariants({ checked: policy.enabled })}
      >
        <span className={settingsSecuritySwitchThumbVariants({ checked: policy.enabled })} />
      </button>
    </div>
  </li>
);

export interface SettingsSecurityPoliciesSectionProps {
  policies: readonly SettingsSecurityPolicyItem[];
  labels: SettingsSecurityScreenLabels;
  onTogglePolicy: (policyId: string, enabled: boolean) => void;
}

export const SettingsSecurityPoliciesSection = ({
  policies,
  labels,
  onTogglePolicy,
}: SettingsSecurityPoliciesSectionProps) => {
  if (policies.length === 0) return null;

  return (
    <section data-slot="settings-security-policies-section" className={settingsSecurityCardClass}>
      <div className="flex items-start gap-2.5">
        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-info">
          <KeyRound className="size-4" aria-hidden="true" />
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="m-0 text-sm font-semibold text-foreground">
            {labels.policiesSectionTitle}
          </h2>
          <p className="m-0 text-xs text-muted-foreground">{labels.policiesSectionDescription}</p>
        </div>
      </div>
      <fieldset className="m-0 border-0 p-0">
        <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
          {policies.map((policy) => (
            <SecurityPolicyRow
              key={policy.id}
              policy={policy}
              labels={labels}
              onToggle={() => onTogglePolicy(policy.id, !policy.enabled)}
            />
          ))}
        </ul>
      </fieldset>
    </section>
  );
};

const SecurityIpRuleRow = ({
  rule,
  labels,
  onRemove,
}: {
  rule: SettingsSecurityIpRuleItem;
  labels: SettingsSecurityScreenLabels;
  onRemove: () => void;
}) => (
  <li
    data-slot="settings-security-ip-row"
    data-ip-rule-id={rule.id}
    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background px-3.5 py-2.5"
  >
    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
      <div className="flex flex-wrap items-center gap-2">
        <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs font-medium text-foreground">
          {rule.cidr}
        </code>
        {rule.label && <span className="text-xs text-foreground">{rule.label}</span>}
      </div>
      {(rule.addedBy || rule.createdAt) && (
        <span className="text-[11px] text-muted-foreground">
          {[rule.addedBy, rule.createdAt].filter(Boolean).join(" · ")}
        </span>
      )}
    </div>
    <button
      type="button"
      aria-label={labels.removeIpRuleAriaLabel(rule.cidr)}
      onClick={onRemove}
      className={settingsSecurityDangerGhostBtnClass}
    >
      <Trash2 className="size-3.5" aria-hidden="true" />
      {labels.removeIpRuleAction}
    </button>
  </li>
);

interface SecurityIpAddInputsProps {
  cidr: string;
  note: string;
  labels: SettingsSecurityScreenLabels;
  onCidrChange: (value: string) => void;
  onNoteChange: (value: string) => void;
  onAdd: () => void;
}

const SecurityIpAddInputs = (props: SecurityIpAddInputsProps) => {
  const cidrId = useId();
  const noteId = useId();

  return (
    <div className="grid grid-cols-1 gap-2 @[640px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] @[640px]:items-end">
      <div className="flex flex-col gap-1">
        <label htmlFor={cidrId} className="text-xs font-medium text-foreground">
          {props.labels.ipCidrLabel}
        </label>
        <input
          id={cidrId}
          type="text"
          value={props.cidr}
          placeholder={props.labels.ipCidrPlaceholder}
          onChange={(event) => props.onCidrChange(event.target.value)}
          className={`${settingsSecurityInputClass} font-mono`}
        />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor={noteId} className="text-xs font-medium text-foreground">
          {props.labels.ipNoteLabel}
        </label>
        <input
          id={noteId}
          type="text"
          value={props.note}
          placeholder={props.labels.ipNotePlaceholder}
          onChange={(event) => props.onNoteChange(event.target.value)}
          className={settingsSecurityInputClass}
        />
      </div>
      <button
        type="button"
        data-slot="settings-security-add-ip"
        onClick={props.onAdd}
        className={settingsSecurityPrimaryBtnClass}
      >
        <Plus className="size-3.5" aria-hidden="true" />
        {props.labels.addIpRuleAction}
      </button>
    </div>
  );
};

const SecurityIpAddForm = ({
  labels,
  onAddIpRule,
}: {
  labels: SettingsSecurityScreenLabels;
  onAddIpRule: (payload: SettingsSecurityAddIpRulePayload) => void;
}) => {
  const [cidr, setCidr] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  const handleAdd = () => {
    const trimmed = cidr.trim();
    if (!isValidSettingsSecurityCidr(trimmed)) {
      setError(labels.ipInvalidCidrError);
      return;
    }
    onAddIpRule({ cidr: trimmed, label: note.trim() || undefined });
    setCidr("");
    setNote("");
    setError("");
  };

  return (
    <div className="flex flex-col gap-2">
      <SecurityIpAddInputs
        cidr={cidr}
        note={note}
        labels={labels}
        onCidrChange={(val) => {
          setCidr(val);
          if (error) setError("");
        }}
        onNoteChange={setNote}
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

export interface SettingsSecurityIpRulesSectionProps {
  ipRules: readonly SettingsSecurityIpRuleItem[];
  labels: SettingsSecurityScreenLabels;
  onAddIpRule: (payload: SettingsSecurityAddIpRulePayload) => void;
  onRemoveIpRule: (ruleId: string) => void;
}

export const SettingsSecurityIpRulesSection = ({
  ipRules,
  labels,
  onAddIpRule,
  onRemoveIpRule,
}: SettingsSecurityIpRulesSectionProps) => (
  <section data-slot="settings-security-ip-section" className={settingsSecurityCardClass}>
    <div className="flex items-start gap-2.5">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-info">
        <Network className="size-4" aria-hidden="true" />
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <h2 className="m-0 text-sm font-semibold text-foreground">{labels.ipRulesSectionTitle}</h2>
        <p className="m-0 text-xs text-muted-foreground">{labels.ipRulesSectionDescription}</p>
      </div>
    </div>
    <SecurityIpAddForm labels={labels} onAddIpRule={onAddIpRule} />
    {ipRules.length === 0 ? (
      <p className="m-0 rounded-xl border border-dashed border-border bg-muted/40 p-4 text-center text-xs text-muted-foreground">
        {labels.ipRulesEmpty}
      </p>
    ) : (
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {ipRules.map((rule) => (
          <SecurityIpRuleRow
            key={rule.id}
            rule={rule}
            labels={labels}
            onRemove={() => onRemoveIpRule(rule.id)}
          />
        ))}
      </ul>
    )}
  </section>
);
