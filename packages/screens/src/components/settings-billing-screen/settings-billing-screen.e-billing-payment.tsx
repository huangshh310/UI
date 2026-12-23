"use client";

import { cn } from "@matt-ui/utils";
import { Check, CreditCard, Pencil } from "lucide-react";
import { useState } from "react";
import {
  BillingAddressCard,
  BillingLabeledInput,
} from "./settings-billing-screen.e-billing-address.js";
import type {
  SettingsBillingAddress,
  SettingsBillingPaymentMethod,
  SettingsBillingScreenLabels,
} from "./settings-billing-screen.types.js";
import {
  settingsBillingBadgeVariants,
  settingsBillingCardClass,
  settingsBillingPrimaryBtnClass,
  settingsBillingSecondaryBtnClass,
} from "./settings-billing-screen.variants.js";

const BillingPaymentFields = ({
  draft,
  labels,
  onPatch,
}: {
  draft: SettingsBillingPaymentMethod;
  labels: SettingsBillingScreenLabels;
  onPatch: (next: Partial<SettingsBillingPaymentMethod>) => void;
}) => (
  <div className="grid grid-cols-1 gap-2.5 @[520px]:grid-cols-2">
    <BillingLabeledInput
      label={labels.cardBrandFieldLabel}
      value={draft.brand}
      onChange={(brand) => onPatch({ brand })}
    />
    <BillingLabeledInput
      label={labels.cardLast4FieldLabel}
      value={draft.last4}
      maxLength={4}
      onChange={(last4) => onPatch({ last4 })}
    />
    <BillingLabeledInput
      label={labels.cardHolderFieldLabel}
      value={draft.holderName ?? ""}
      onChange={(holderName) => onPatch({ holderName })}
    />
    <BillingLabeledInput
      label={labels.cardExpiryFieldLabel}
      value={draft.expiry}
      maxLength={7}
      onChange={(expiry) => onPatch({ expiry })}
    />
  </div>
);

const BillingPaymentEditForm = ({
  initialValue,
  labels,
  onCancel,
  onSave,
}: {
  initialValue: SettingsBillingPaymentMethod;
  labels: SettingsBillingScreenLabels;
  onCancel: () => void;
  onSave: (next: SettingsBillingPaymentMethod) => void;
}) => {
  const [draft, setDraft] = useState<SettingsBillingPaymentMethod>(initialValue);
  const patch = (next: Partial<SettingsBillingPaymentMethod>) =>
    setDraft((prev) => ({ ...prev, ...next }));

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSave(draft);
      }}
      className="flex flex-col gap-2.5"
    >
      <BillingPaymentFields draft={draft} labels={labels} onPatch={patch} />
      <div className="flex items-center justify-end gap-2 pt-1">
        <button type="button" onClick={onCancel} className={settingsBillingSecondaryBtnClass}>
          {labels.cancelAction}
        </button>
        <button type="submit" className={settingsBillingPrimaryBtnClass}>
          {labels.savePaymentMethodAction}
        </button>
      </div>
    </form>
  );
};

const BillingPaymentSummary = ({
  paymentMethod,
  saved,
  labels,
}: {
  paymentMethod: SettingsBillingPaymentMethod;
  saved: boolean;
  labels: SettingsBillingScreenLabels;
}) => (
  <div className="flex flex-col gap-1 text-xs text-muted-foreground">
    <span className="font-medium text-foreground">
      {paymentMethod.brand} ·{" "}
      <span className="font-mono">{labels.cardEndingPrefix(paymentMethod.last4)}</span>
    </span>
    {paymentMethod.holderName && <span>{paymentMethod.holderName}</span>}
    <span>{labels.cardExpiryPrefix(paymentMethod.expiry)}</span>
    {saved && (
      <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-success">
        <Check className="size-3" aria-hidden="true" />
        {labels.savedNotice}
      </span>
    )}
  </div>
);

const BillingPaymentCardHeader = ({
  isDefault,
  editing,
  labels,
  onStartEdit,
}: {
  isDefault?: boolean;
  editing: boolean;
  labels: SettingsBillingScreenLabels;
  onStartEdit: () => void;
}) => (
  <div className="flex items-center justify-between gap-2">
    <div className="flex items-center gap-2">
      <CreditCard className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      <h3 className="m-0 text-xs font-semibold text-foreground">{labels.paymentMethodTitle}</h3>
      {isDefault && (
        <span className={settingsBillingBadgeVariants({ tone: "success" })}>
          {labels.defaultPaymentBadge}
        </span>
      )}
    </div>
    {!editing && (
      <button type="button" onClick={onStartEdit} className={settingsBillingSecondaryBtnClass}>
        <Pencil className="size-3" aria-hidden="true" />
        {labels.updatePaymentMethodAction}
      </button>
    )}
  </div>
);

const BillingPaymentCard = ({
  paymentMethod,
  labels,
  onSavePayment,
}: {
  paymentMethod: SettingsBillingPaymentMethod;
  labels: SettingsBillingScreenLabels;
  onSavePayment: (next: SettingsBillingPaymentMethod) => void;
}) => {
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  return (
    <div
      data-slot="settings-billing-payment-card"
      className="flex min-w-0 flex-col gap-3 px-4 py-4"
    >
      <BillingPaymentCardHeader
        isDefault={paymentMethod.isDefault}
        editing={editing}
        labels={labels}
        onStartEdit={() => {
          setSaved(false);
          setEditing(true);
        }}
      />
      {editing ? (
        <BillingPaymentEditForm
          initialValue={paymentMethod}
          labels={labels}
          onCancel={() => setEditing(false)}
          onSave={(next) => {
            onSavePayment(next);
            setEditing(false);
            setSaved(true);
          }}
        />
      ) : (
        <BillingPaymentSummary paymentMethod={paymentMethod} saved={saved} labels={labels} />
      )}
    </div>
  );
};

export interface SettingsBillingDetailsSectionProps {
  billingAddress?: SettingsBillingAddress;
  paymentMethod?: SettingsBillingPaymentMethod;
  labels: SettingsBillingScreenLabels;
  onUpdateBillingAddress: (address: SettingsBillingAddress) => void;
  onUpdatePaymentMethod: (paymentMethod: SettingsBillingPaymentMethod) => void;
}

export const SettingsBillingDetailsSection = ({
  billingAddress,
  paymentMethod,
  labels,
  onUpdateBillingAddress,
  onUpdatePaymentMethod,
}: SettingsBillingDetailsSectionProps) => {
  if (!billingAddress && !paymentMethod) return null;

  return (
    <section data-slot="settings-billing-details-section" className="flex min-w-0 flex-col gap-2.5">
      <div className="flex flex-col gap-0.5">
        <h2 className="m-0 text-sm font-semibold text-foreground">
          {labels.billingDetailsSectionTitle}
        </h2>
        <p className="m-0 text-xs text-muted-foreground">
          {labels.billingDetailsSectionDescription}
        </p>
      </div>
      <div className={cn(settingsBillingCardClass, "divide-y divide-border/50")}>
        {billingAddress && (
          <BillingAddressCard
            address={billingAddress}
            labels={labels}
            onSaveAddress={onUpdateBillingAddress}
          />
        )}
        {paymentMethod && (
          <BillingPaymentCard
            paymentMethod={paymentMethod}
            labels={labels}
            onSavePayment={onUpdatePaymentMethod}
          />
        )}
      </div>
    </section>
  );
};
