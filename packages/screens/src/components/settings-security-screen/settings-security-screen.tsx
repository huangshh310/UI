"use client";

import { cn } from "@matt-ui/utils";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState } from "@matt-ui/ui/data-state";
import { stripSettingsSecurityProps } from "./settings-security-screen.a-model.js";
import {
  SettingsSecurityHeader,
  SettingsSecuritySidebar,
} from "./settings-security-screen.b-nav.js";
import { useSettingsSecurityState } from "./settings-security-screen.b-state.js";
import { SettingsSecurityDomainsSection } from "./settings-security-screen.c-domains.js";
import {
  SettingsSecurityIpRulesSection,
  SettingsSecurityPoliciesSection,
} from "./settings-security-screen.d-policies-ip.js";
import {
  SettingsSecurityDangerSection,
  SettingsSecuritySignOutDialog,
} from "./settings-security-screen.e-danger.js";
import type {
  SettingsSecurityScreenData,
  SettingsSecurityScreenProps,
} from "./settings-security-screen.types.js";
import {
  settingsSecurityRootVariants,
  settingsSecurityScrollClass,
} from "./settings-security-screen.variants.js";

const SettingsSecurityMainSections = ({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useSettingsSecurityState>;
  formatValue?: (value: number) => string;
}) => (
  <>
    <SettingsSecurityDomainsSection
      domains={state.domainsState.domains}
      labels={state.labels}
      onAddDomain={state.domainsState.handleAddDomain}
      onVerifyDomain={state.domainsState.handleVerifyDomain}
      onRemoveDomain={state.domainsState.handleRemoveDomain}
    />
    <SettingsSecurityPoliciesSection
      policies={state.policiesIpState.policies}
      labels={state.labels}
      onTogglePolicy={state.policiesIpState.handleTogglePolicy}
    />
    <SettingsSecurityIpRulesSection
      ipRules={state.policiesIpState.ipRules}
      labels={state.labels}
      onAddIpRule={state.policiesIpState.handleAddIpRule}
      onRemoveIpRule={state.policiesIpState.handleRemoveIpRule}
    />
    <SettingsSecurityDangerSection
      dangerZone={state.model.dangerZone}
      signedOutAll={state.danger.signedOutAll}
      labels={state.labels}
      formatValue={formatValue}
      onOpenSignOutDialog={state.danger.openDialog}
    />
  </>
);

const SettingsSecurityContent = ({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useSettingsSecurityState>;
  formatValue?: (value: number) => string;
}) => (
  <div
    className={cn(
      "grid min-h-0 flex-1 grid-cols-1",
      state.sections.length > 0 && "@[760px]:grid-cols-[220px_minmax(0,1fr)]",
    )}
  >
    <SettingsSecuritySidebar
      heading={state.model.settingsNavTitle}
      sections={state.sections}
      activeSectionId={state.activeSection}
      labels={state.labels}
      onSelectSection={state.setActiveSection}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={settingsSecurityScrollClass}
    >
      <div className="mx-auto flex w-full max-w-[760px] flex-col gap-6 px-6 py-8">
        <SettingsSecurityHeader
          title={state.model.title}
          subtitle={state.model.subtitle}
          labels={state.labels}
        />
        <SettingsSecurityMainSections state={state} formatValue={formatValue} />
      </div>
    </div>
  </div>
);

const SecurityScreenRoot = <TSource,>({
  props,
  state,
  domProps,
  inShell,
}: {
  props: SettingsSecurityScreenProps<TSource>;
  state: ReturnType<typeof useSettingsSecurityState>;
  domProps: ReturnType<typeof stripSettingsSecurityProps>;
  inShell: boolean;
}) => (
  <div
    {...(inShell ? {} : domProps)}
    data-slot="settings-security-screen"
    className={cn(settingsSecurityRootVariants({ inShell }), !inShell && props.className)}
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
      <SettingsSecurityContent state={state} formatValue={props.formatValue} />
    </DataState>
    <SettingsSecuritySignOutDialog
      open={state.danger.dialogOpen}
      confirmPhrase={state.confirmPhrase}
      confirmInput={state.danger.confirmInput}
      labels={state.labels}
      onChangeInput={state.danger.setConfirmInput}
      onClose={state.danger.closeDialog}
      onConfirm={state.danger.confirmSignOut}
    />
  </div>
);

export const SettingsSecurityScreen = <TSource = SettingsSecurityScreenData,>(
  props: SettingsSecurityScreenProps<TSource>,
) => {
  const state = useSettingsSecurityState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripSettingsSecurityProps(props);
  const screenNode = (
    <SecurityScreenRoot props={props} state={state} domProps={domProps} inShell={inShell} />
  );

  if (!props.shell) return screenNode;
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
      {screenNode}
    </AppShell>
  );
};
