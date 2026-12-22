import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type SettingsSecurityDomainStatus = "verified" | "pending" | "failed";

export interface SettingsSecurityNavSection {
  id: string;
  label: string;
  group?: string;
  badge?: string;
  description?: string;
}

export interface SettingsSecurityDomainItem {
  id: string;
  domain: string;
  status: SettingsSecurityDomainStatus;
  verificationRecord?: string;
  addedAt?: string;
  verifiedAt?: string;
}

export interface SettingsSecurityPolicyItem {
  id: string;
  title: string;
  description?: string;
  enabled: boolean;
  providerLabel?: string;
  badge?: string;
}

export interface SettingsSecurityIpRuleItem {
  id: string;
  cidr: string;
  label?: string;
  createdAt?: string;
  addedBy?: string;
}

export interface SettingsSecurityAddIpRulePayload {
  cidr: string;
  label?: string;
}

export interface SettingsSecurityDangerZone {
  activeSessionsCount?: number;
  description?: string;
  confirmPhrase?: string;
  lastSignOutAllAt?: string;
}

export interface SettingsSecurityScreenData {
  title?: string;
  subtitle?: string;
  settingsNavTitle?: string;
  settingsSections?: readonly SettingsSecurityNavSection[];
  activeSettingsSection?: string;
  domains?: readonly SettingsSecurityDomainItem[];
  policies?: readonly SettingsSecurityPolicyItem[];
  ipRules?: readonly SettingsSecurityIpRuleItem[];
  dangerZone?: SettingsSecurityDangerZone;
}

export interface SettingsSecurityScreenLabels extends DataStateLabels {
  defaultTitle: string;
  settingsNavLabel: string;
  settingsNavHeading: string;
  domainsSectionTitle: string;
  domainsSectionDescription: string;
  domainInputLabel: string;
  domainInputPlaceholder: string;
  addDomainAction: string;
  domainInvalidError: string;
  domainDuplicateError: string;
  domainStatusVerified: string;
  domainStatusPending: string;
  domainStatusFailed: string;
  domainRecordPrefix: string;
  verifyDomainAction: string;
  verifyDomainAriaLabel: (domain: string) => string;
  removeDomainAction: string;
  removeDomainAriaLabel: (domain: string) => string;
  domainsEmpty: string;
  policiesSectionTitle: string;
  policiesSectionDescription: string;
  policyEnabledLabel: string;
  policyDisabledLabel: string;
  policyToggleAriaLabel: (title: string) => string;
  ipRulesSectionTitle: string;
  ipRulesSectionDescription: string;
  ipCidrLabel: string;
  ipCidrPlaceholder: string;
  ipNoteLabel: string;
  ipNotePlaceholder: string;
  addIpRuleAction: string;
  ipInvalidCidrError: string;
  removeIpRuleAction: string;
  removeIpRuleAriaLabel: (cidr: string) => string;
  ipRulesEmpty: string;
  dangerSectionTitle: string;
  dangerSectionDescription: string;
  signOutAllTitle: string;
  signOutAllDescription: string;
  signOutAllSessionsBadge: (count: string) => string;
  signOutAllTriggerAction: string;
  signedOutAllHint: string;
  signOutDialogTitle: string;
  signOutDialogDescription: (phrase: string) => string;
  signOutConfirmInputLabel: string;
  signOutConfirmPlaceholder: (phrase: string) => string;
  signOutConfirmAction: string;
  defaultConfirmPhrase: string;
  cancelAction: string;
}

export interface SettingsSecurityScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  activeSettingsSection?: string;
  defaultActiveSettingsSection?: string;
  onSelectSettingsSection?: (sectionId: string) => void;
  onAddDomain?: (domain: string) => void;
  onVerifyDomain?: (domainId: string) => void;
  onRemoveDomain?: (domainId: string) => void;
  onTogglePolicy?: (policyId: string, enabled: boolean) => void;
  onAddIpRule?: (payload: SettingsSecurityAddIpRulePayload) => void;
  onRemoveIpRule?: (ruleId: string) => void;
  onSignOutAll?: () => void;
  formatValue?: (value: number) => string;
  labels?: Partial<SettingsSecurityScreenLabels>;
}

export type SettingsSecurityScreenProps<TSource = SettingsSecurityScreenData> =
  SettingsSecurityScreenBaseProps & DataSourceProps<SettingsSecurityScreenData, TSource>;
