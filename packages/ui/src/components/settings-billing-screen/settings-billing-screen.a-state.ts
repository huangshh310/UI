"use client";

import { useMemo, useState } from "react";
import type {
  SettingsBillingAddress,
  SettingsBillingPaymentMethod,
  SettingsBillingScreenData,
} from "./settings-billing-screen.types.js";

export const useBillingAddonsState = (
  modelAddons: SettingsBillingScreenData["addons"],
  onToggleAddon?: (addonId: string, enabled: boolean) => void,
) => {
  const [overrides, setOverrides] = useState<ReadonlyMap<string, boolean>>(() => new Map());
  const addons = useMemo(
    () =>
      (modelAddons ?? []).map((item) => ({
        ...item,
        enabled: overrides.has(item.id) ? Boolean(overrides.get(item.id)) : item.enabled,
      })),
    [modelAddons, overrides],
  );
  const handleToggleAddon = (addonId: string, enabled: boolean) => {
    setOverrides((prev) => new Map(prev).set(addonId, enabled));
    onToggleAddon?.(addonId, enabled);
  };
  return { addons, handleToggleAddon };
};

export const useBillingDetailsCancelState = (
  model: SettingsBillingScreenData,
  onUpdateBillingAddress?: (address: SettingsBillingAddress) => void,
  onUpdatePaymentMethod?: (paymentMethod: SettingsBillingPaymentMethod) => void,
  onCancelSubscription?: () => void,
) => {
  const [addressOverride, setAddressOverride] = useState<SettingsBillingAddress | undefined>();
  const [paymentOverride, setPaymentOverride] = useState<
    SettingsBillingPaymentMethod | undefined
  >();
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [canceled, setCanceled] = useState(false);

  return {
    billingAddress: addressOverride ?? model.billingAddress,
    paymentMethod: paymentOverride ?? model.paymentMethod,
    cancelDialogOpen,
    canceled,
    openCancelDialog: () => setCancelDialogOpen(true),
    closeCancelDialog: () => setCancelDialogOpen(false),
    handleUpdateAddress: (next: SettingsBillingAddress) => {
      setAddressOverride(next);
      onUpdateBillingAddress?.(next);
    },
    handleUpdatePayment: (next: SettingsBillingPaymentMethod) => {
      setPaymentOverride(next);
      onUpdatePaymentMethod?.(next);
    },
    handleConfirmCancel: () => {
      setCanceled(true);
      setCancelDialogOpen(false);
      onCancelSubscription?.();
    },
  };
};
