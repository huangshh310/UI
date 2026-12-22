"use client";

import { useMemo, useState } from "react";
import { resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import {
  DEFAULT_SETTINGS_SECURITY_LABELS,
  isSettingsSecurityDataEmpty,
  resolveSettingsSecurityInitialSection,
  useSettingsSecurityControlledState,
} from "./settings-security-screen.a-model.js";
import type {
  SettingsSecurityAddIpRulePayload,
  SettingsSecurityDomainItem,
  SettingsSecurityIpRuleItem,
  SettingsSecurityScreenData,
  SettingsSecurityScreenLabels,
  SettingsSecurityScreenProps,
} from "./settings-security-screen.types.js";

const useSecurityDomainsState = (
  model: SettingsSecurityScreenData,
  onAddDomain?: (domain: string) => void,
  onVerifyDomain?: (domainId: string) => void,
  onRemoveDomain?: (domainId: string) => void,
) => {
  const [addedDomains, setAddedDomains] = useState<readonly SettingsSecurityDomainItem[]>([]);
  const [verifiedIds, setVerifiedIds] = useState<readonly string[]>([]);
  const [removedIds, setRemovedIds] = useState<readonly string[]>([]);

  const domains = useMemo(() => {
    const removedSet = new Set(removedIds);
    const verifiedSet = new Set(verifiedIds);
    return [...(model.domains ?? []), ...addedDomains]
      .filter((item) => !removedSet.has(item.id))
      .map((item) => ({
        ...item,
        status: verifiedSet.has(item.id) ? "verified" : item.status,
      }));
  }, [model.domains, addedDomains, verifiedIds, removedIds]);

  const handleAddDomain = (domain: string) => {
    const item: SettingsSecurityDomainItem = {
      id: `dom-custom-${addedDomains.length + 1}`,
      domain,
      status: "pending",
      verificationRecord: `nova-verify=${domain.replaceAll(".", "-")}`,
    };
    setAddedDomains((prev) => [...prev, item]);
    onAddDomain?.(domain);
  };
  const handleVerifyDomain = (domainId: string) => {
    setVerifiedIds((prev) => (prev.includes(domainId) ? prev : [...prev, domainId]));
    onVerifyDomain?.(domainId);
  };
  const handleRemoveDomain = (domainId: string) => {
    setRemovedIds((prev) => (prev.includes(domainId) ? prev : [...prev, domainId]));
    onRemoveDomain?.(domainId);
  };

  return { domains, handleAddDomain, handleVerifyDomain, handleRemoveDomain };
};

const useSecurityPoliciesAndIpState = (
  model: SettingsSecurityScreenData,
  onTogglePolicy?: (policyId: string, enabled: boolean) => void,
  onAddIpRule?: (payload: SettingsSecurityAddIpRulePayload) => void,
  onRemoveIpRule?: (ruleId: string) => void,
) => {
  const [policyOverrides, setPolicyOverrides] = useState<ReadonlyMap<string, boolean>>(
    () => new Map(),
  );
  const [addedRules, setAddedRules] = useState<readonly SettingsSecurityIpRuleItem[]>([]);
  const [removedRuleIds, setRemovedRuleIds] = useState<readonly string[]>([]);

  const policies = useMemo(
    () =>
      (model.policies ?? []).map((item) => ({
        ...item,
        enabled: policyOverrides.has(item.id)
          ? Boolean(policyOverrides.get(item.id))
          : item.enabled,
      })),
    [model.policies, policyOverrides],
  );
  const ipRules = useMemo(() => {
    const removedSet = new Set(removedRuleIds);
    return [...(model.ipRules ?? []), ...addedRules].filter((item) => !removedSet.has(item.id));
  }, [model.ipRules, addedRules, removedRuleIds]);

  const handleTogglePolicy = (policyId: string, enabled: boolean) => {
    setPolicyOverrides((prev) => new Map(prev).set(policyId, enabled));
    onTogglePolicy?.(policyId, enabled);
  };
  const handleAddIpRule = (payload: SettingsSecurityAddIpRulePayload) => {
    const item: SettingsSecurityIpRuleItem = {
      id: `ip-custom-${addedRules.length + 1}`,
      cidr: payload.cidr,
      label: payload.label,
    };
    setAddedRules((prev) => [...prev, item]);
    onAddIpRule?.(payload);
  };
  const handleRemoveIpRule = (ruleId: string) => {
    setRemovedRuleIds((prev) => (prev.includes(ruleId) ? prev : [...prev, ruleId]));
    onRemoveIpRule?.(ruleId);
  };

  return { policies, ipRules, handleTogglePolicy, handleAddIpRule, handleRemoveIpRule };
};

const useSecurityDangerState = (onSignOutAll?: () => void) => {
  const [signedOutAll, setSignedOutAll] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmInput, setConfirmInput] = useState("");

  const openDialog = () => {
    setConfirmInput("");
    setDialogOpen(true);
  };
  const closeDialog = () => {
    setDialogOpen(false);
    setConfirmInput("");
  };
  const confirmSignOut = () => {
    setSignedOutAll(true);
    setDialogOpen(false);
    setConfirmInput("");
    onSignOutAll?.();
  };

  return {
    signedOutAll,
    dialogOpen,
    confirmInput,
    setConfirmInput,
    openDialog,
    closeDialog,
    confirmSignOut,
  };
};

export const useSettingsSecurityState = <TSource>(props: SettingsSecurityScreenProps<TSource>) => {
  const adapted = useAdaptedData<SettingsSecurityScreenData, TSource>(props);
  const model = useMemo<SettingsSecurityScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo<SettingsSecurityScreenLabels>(
    () => ({ ...DEFAULT_SETTINGS_SECURITY_LABELS, ...props.labels }),
    [props.labels],
  );
  const [activeSection, setActiveSection] = useSettingsSecurityControlledState(
    props.activeSettingsSection,
    resolveSettingsSecurityInitialSection(props.defaultActiveSettingsSection, model),
    props.onSelectSettingsSection,
  );
  const domainsState = useSecurityDomainsState(
    model,
    props.onAddDomain,
    props.onVerifyDomain,
    props.onRemoveDomain,
  );
  const policiesIpState = useSecurityPoliciesAndIpState(
    model,
    props.onTogglePolicy,
    props.onAddIpRule,
    props.onRemoveIpRule,
  );
  const danger = useSecurityDangerState(props.onSignOutAll);

  return {
    model,
    labels,
    sections: model.settingsSections ?? [],
    activeSection,
    setActiveSection,
    domainsState,
    policiesIpState,
    danger,
    confirmPhrase: model.dangerZone?.confirmPhrase ?? labels.defaultConfirmPhrase,
    resolvedStatus: resolveDataStatus(props.status, isSettingsSecurityDataEmpty(adapted)),
  };
};
