"use client";

import { cn } from "@matt-ui/utils";
import { useMemo } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  DEFAULT_SETTINGS_BILLING_LABELS,
  isSettingsBillingDataEmpty,
  resolveDefaultSettingsBillingCycle,
  resolveDefaultSettingsBillingPlanId,
  stripSettingsBillingProps,
  useSettingsBillingControlledState,
} from "./settings-billing-screen.a-model.js";
import {
  useBillingAddonsState,
  useBillingDetailsCancelState,
} from "./settings-billing-screen.a-state.js";
import { SettingsBillingHeader, SettingsBillingSidebar } from "./settings-billing-screen.b-nav.js";
import { SettingsBillingOverviewSection } from "./settings-billing-screen.c-overview.js";
import { SettingsBillingAddonsSection } from "./settings-billing-screen.d-addons.js";
import { SettingsBillingPlansSection } from "./settings-billing-screen.d-plans.js";
import { SettingsBillingDetailsSection } from "./settings-billing-screen.e-billing-payment.js";
import {
  SettingsBillingCancelDialog,
  SettingsBillingCancelSection,
  SettingsBillingInvoicesSection,
} from "./settings-billing-screen.f-invoices.js";
import type {
  SettingsBillingCycle,
  SettingsBillingScreenData,
  SettingsBillingScreenLabels,
  SettingsBillingScreenProps,
} from "./settings-billing-screen.types.js";
import {
  settingsBillingRootVariants,
  settingsBillingScrollClass,
} from "./settings-billing-screen.variants.js";

const useSettingsBillingState = <TSource,>(props: SettingsBillingScreenProps<TSource>) => {
  const adapted = useAdaptedData<SettingsBillingScreenData, TSource>(props);
  const model = useMemo<SettingsBillingScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo<SettingsBillingScreenLabels>(
    () => ({ ...DEFAULT_SETTINGS_BILLING_LABELS, ...props.labels }),
    [props.labels],
  );
  const sections = useMemo(() => model.settingsSections ?? [], [model.settingsSections]);
  const defaultSection =
    props.defaultActiveSettingsSection ?? model.activeSettingsSection ?? sections[0]?.id ?? "";
  const [activeSection, setActiveSection] = useSettingsBillingControlledState(
    props.activeSettingsSection,
    defaultSection,
    props.onSelectSettingsSection,
  );
  const [billingCycle, setBillingCycle] = useSettingsBillingControlledState<SettingsBillingCycle>(
    props.billingCycle,
    resolveDefaultSettingsBillingCycle(props.defaultBillingCycle, model),
    props.onBillingCycleChange,
  );
  const [selectedPlanId, setSelectedPlanId] = useSettingsBillingControlledState(
    props.selectedPlanId,
    resolveDefaultSettingsBillingPlanId(props.defaultSelectedPlanId, model),
    (planId) => props.onSelectPlan?.(planId, billingCycle),
  );
  const addonsState = useBillingAddonsState(model.addons, props.onToggleAddon);
  const detailsState = useBillingDetailsCancelState(
    model,
    props.onUpdateBillingAddress,
    props.onUpdatePaymentMethod,
    props.onCancelSubscription,
  );

  return {
    model,
    labels,
    sections,
    activeSection,
    setActiveSection,
    billingCycle,
    setBillingCycle,
    selectedPlanId,
    setSelectedPlanId,
    addonsState,
    detailsState,
    resolvedStatus: resolveDataStatus(props.status, isSettingsBillingDataEmpty(adapted)),
  };
};

const SettingsBillingTopSections = ({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useSettingsBillingState>;
  formatValue?: (value: number) => string;
}) => (
  <>
    <SettingsBillingOverviewSection
      subscription={state.model.subscription}
      canceled={state.detailsState.canceled}
      labels={state.labels}
      formatValue={formatValue}
    />
    <SettingsBillingPlansSection
      plans={state.model.plans ?? []}
      billingCycle={state.billingCycle}
      yearlySavingsBadge={state.model.yearlySavingsBadge}
      selectedPlanId={state.selectedPlanId}
      labels={state.labels}
      formatValue={formatValue}
      onChangeCycle={state.setBillingCycle}
      onSelectPlan={state.setSelectedPlanId}
    />
    <SettingsBillingAddonsSection
      addons={state.addonsState.addons}
      billingCycle={state.billingCycle}
      labels={state.labels}
      formatValue={formatValue}
      onToggleAddon={state.addonsState.handleToggleAddon}
    />
  </>
);

const SettingsBillingLowerSections = ({
  state,
  formatValue,
  onDownloadInvoice,
}: {
  state: ReturnType<typeof useSettingsBillingState>;
  formatValue?: (value: number) => string;
  onDownloadInvoice?: (invoiceId: string) => void;
}) => (
  <>
    <SettingsBillingDetailsSection
      billingAddress={state.detailsState.billingAddress}
      paymentMethod={state.detailsState.paymentMethod}
      labels={state.labels}
      onUpdateBillingAddress={state.detailsState.handleUpdateAddress}
      onUpdatePaymentMethod={state.detailsState.handleUpdatePayment}
    />
    <SettingsBillingInvoicesSection
      invoices={state.model.invoices ?? []}
      labels={state.labels}
      formatValue={formatValue}
      onDownloadInvoice={(invoiceId) => onDownloadInvoice?.(invoiceId)}
    />
    <SettingsBillingCancelSection
      subscription={state.model.subscription}
      canceled={state.detailsState.canceled}
      labels={state.labels}
      onOpenCancelDialog={state.detailsState.openCancelDialog}
    />
  </>
);

const SettingsBillingContent = ({
  state,
  formatValue,
  onDownloadInvoice,
}: {
  state: ReturnType<typeof useSettingsBillingState>;
  formatValue?: (value: number) => string;
  onDownloadInvoice?: (invoiceId: string) => void;
}) => (
  <div
    className={cn(
      "grid min-h-0 flex-1 grid-cols-1",
      state.sections.length > 0 && "@[760px]:grid-cols-[220px_minmax(0,1fr)]",
    )}
  >
    <SettingsBillingSidebar
      heading={state.model.settingsNavTitle}
      sections={state.sections}
      activeSectionId={state.activeSection}
      labels={state.labels}
      onSelectSection={state.setActiveSection}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={settingsBillingScrollClass}
    >
      <div className="mx-auto flex w-full max-w-[760px] flex-col gap-7 px-6 py-8">
        <SettingsBillingHeader
          title={state.model.title}
          subtitle={state.model.subtitle}
          labels={state.labels}
        />
        <SettingsBillingTopSections state={state} formatValue={formatValue} />
        <SettingsBillingLowerSections
          state={state}
          formatValue={formatValue}
          onDownloadInvoice={onDownloadInvoice}
        />
      </div>
    </div>
  </div>
);

const SettingsBillingScreenBody = <TSource,>({
  props,
  state,
  inShell,
  domProps,
}: {
  props: SettingsBillingScreenProps<TSource>;
  state: ReturnType<typeof useSettingsBillingState>;
  inShell: boolean;
  domProps: ReturnType<typeof stripSettingsBillingProps>;
}) => (
  <div
    {...(inShell ? {} : domProps)}
    data-slot="settings-billing-screen"
    className={cn(settingsBillingRootVariants({ inShell }), !inShell && props.className)}
    style={inShell ? undefined : props.style}
  >
    <DataState
      status={state.resolvedStatus}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={state.labels}
      className="flex min-h-0 flex-1 flex-col"
    >
      <SettingsBillingContent
        state={state}
        formatValue={props.formatValue}
        onDownloadInvoice={props.onDownloadInvoice}
      />
    </DataState>
    <SettingsBillingCancelDialog
      open={state.detailsState.cancelDialogOpen}
      planName={state.model.subscription?.planName ?? ""}
      nextBillingDate={state.model.subscription?.nextBillingDate ?? ""}
      labels={state.labels}
      onClose={state.detailsState.closeCancelDialog}
      onConfirm={state.detailsState.handleConfirmCancel}
    />
  </div>
);

export const SettingsBillingScreen = <TSource = SettingsBillingScreenData,>(
  props: SettingsBillingScreenProps<TSource>,
) => {
  const state = useSettingsBillingState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripSettingsBillingProps(props);
  const body = (
    <SettingsBillingScreenBody props={props} state={state} inShell={inShell} domProps={domProps} />
  );

  if (!props.shell) return body;
  return (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {body}
    </AppShell>
  );
};
