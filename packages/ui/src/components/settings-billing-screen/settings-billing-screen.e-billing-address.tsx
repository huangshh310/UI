"use client";

import { Building2, Check, Pencil } from "lucide-react";
import { useId, useState } from "react";
import type {
  SettingsBillingAddress,
  SettingsBillingScreenLabels,
} from "./settings-billing-screen.types.js";
import {
  settingsBillingInputClass,
  settingsBillingPrimaryBtnClass,
  settingsBillingSecondaryBtnClass,
} from "./settings-billing-screen.variants.js";

export const BillingLabeledInput = ({
  label,
  value,
  onChange,
  type = "text",
  maxLength,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "email";
  maxLength?: number;
}) => {
  const inputId = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={inputId} className="text-[11px] font-medium text-muted-foreground">
        {label}
      </label>
      <input
        id={inputId}
        type={type}
        value={value}
        maxLength={maxLength}
        onChange={(event) => onChange(event.target.value)}
        className={settingsBillingInputClass}
      />
    </div>
  );
};

const BillingAddressFields = ({
  draft,
  labels,
  onPatch,
}: {
  draft: SettingsBillingAddress;
  labels: SettingsBillingScreenLabels;
  onPatch: (next: Partial<SettingsBillingAddress>) => void;
}) => (
  <div className="grid grid-cols-1 gap-2.5 @[520px]:grid-cols-2">
    <BillingLabeledInput
      label={labels.companyFieldLabel}
      value={draft.companyName}
      onChange={(companyName) => onPatch({ companyName })}
    />
    <BillingLabeledInput
      label={labels.billingEmailFieldLabel}
      type="email"
      value={draft.email}
      onChange={(email) => onPatch({ email })}
    />
    <BillingLabeledInput
      label={labels.addressLineFieldLabel}
      value={draft.addressLine}
      onChange={(addressLine) => onPatch({ addressLine })}
    />
    <BillingLabeledInput
      label={labels.cityRegionFieldLabel}
      value={draft.cityRegion}
      onChange={(cityRegion) => onPatch({ cityRegion })}
    />
    <BillingLabeledInput
      label={labels.countryFieldLabel}
      value={draft.country}
      onChange={(country) => onPatch({ country })}
    />
    <BillingLabeledInput
      label={labels.taxIdFieldLabel}
      value={draft.taxId ?? ""}
      onChange={(taxId) => onPatch({ taxId })}
    />
  </div>
);

const BillingAddressEditForm = ({
  initialValue,
  labels,
  onCancel,
  onSave,
}: {
  initialValue: SettingsBillingAddress;
  labels: SettingsBillingScreenLabels;
  onCancel: () => void;
  onSave: (next: SettingsBillingAddress) => void;
}) => {
  const [draft, setDraft] = useState<SettingsBillingAddress>(initialValue);
  const patch = (next: Partial<SettingsBillingAddress>) =>
    setDraft((prev) => ({ ...prev, ...next }));

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSave(draft);
      }}
      className="flex flex-col gap-2.5"
    >
      <BillingAddressFields draft={draft} labels={labels} onPatch={patch} />
      <div className="flex items-center justify-end gap-2 pt-1">
        <button type="button" onClick={onCancel} className={settingsBillingSecondaryBtnClass}>
          {labels.cancelAction}
        </button>
        <button type="submit" className={settingsBillingPrimaryBtnClass}>
          {labels.saveBillingAddressAction}
        </button>
      </div>
    </form>
  );
};

const BillingAddressSummary = ({
  address,
  saved,
  labels,
}: {
  address: SettingsBillingAddress;
  saved: boolean;
  labels: SettingsBillingScreenLabels;
}) => (
  <div className="flex flex-col gap-1 text-xs text-muted-foreground">
    <span className="font-medium text-foreground">{address.companyName}</span>
    <span>{address.email}</span>
    <span>
      {address.addressLine} · {address.cityRegion}
      {address.postalCode ? ` ${address.postalCode}` : ""} · {address.country}
    </span>
    {address.taxId && <span className="font-mono text-[11px]">{address.taxId}</span>}
    {saved && (
      <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-success">
        <Check className="size-3" aria-hidden="true" />
        {labels.savedNotice}
      </span>
    )}
  </div>
);

const BillingAddressCardHeader = ({
  editing,
  labels,
  onStartEdit,
}: {
  editing: boolean;
  labels: SettingsBillingScreenLabels;
  onStartEdit: () => void;
}) => (
  <div className="flex items-center justify-between gap-2">
    <div className="flex items-center gap-2">
      <Building2 className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      <h3 className="m-0 text-xs font-semibold text-foreground">{labels.billingAddressTitle}</h3>
    </div>
    {!editing && (
      <button type="button" onClick={onStartEdit} className={settingsBillingSecondaryBtnClass}>
        <Pencil className="size-3" aria-hidden="true" />
        {labels.editBillingAddressAction}
      </button>
    )}
  </div>
);

export const BillingAddressCard = ({
  address,
  labels,
  onSaveAddress,
}: {
  address: SettingsBillingAddress;
  labels: SettingsBillingScreenLabels;
  onSaveAddress: (next: SettingsBillingAddress) => void;
}) => {
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  return (
    <div
      data-slot="settings-billing-address-card"
      className="flex min-w-0 flex-col gap-3 rounded-xl border border-border bg-background p-3.5"
    >
      <BillingAddressCardHeader
        editing={editing}
        labels={labels}
        onStartEdit={() => {
          setSaved(false);
          setEditing(true);
        }}
      />
      {editing ? (
        <BillingAddressEditForm
          initialValue={address}
          labels={labels}
          onCancel={() => setEditing(false)}
          onSave={(next) => {
            onSaveAddress(next);
            setEditing(false);
            setSaved(true);
          }}
        />
      ) : (
        <BillingAddressSummary address={address} saved={saved} labels={labels} />
      )}
    </div>
  );
};
