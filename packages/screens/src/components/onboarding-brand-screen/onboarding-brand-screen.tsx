"use client";

import { cn } from "@matt-ui/utils";
import { useCallback, useMemo, useState } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  buildInitialBrandValue,
  DEFAULT_ONBOARDING_BRAND_LABELS,
  hasBrandAlias,
  isOnboardingBrandDataEmpty,
  stripOnboardingBrandProps,
} from "./onboarding-brand-screen.a-model.js";
import { OnboardingBrandFormPane } from "./onboarding-brand-screen.b-form.js";
import { OnboardingBrandPreviewPane } from "./onboarding-brand-screen.c-preview.js";
import type {
  OnboardingBrandScreenData,
  OnboardingBrandScreenLabels,
  OnboardingBrandScreenProps,
  OnboardingBrandValue,
} from "./onboarding-brand-screen.types.js";
import { onboardingBrandRootVariants } from "./onboarding-brand-screen.variants.js";

const useBrandMutations = <TSource,>(
  props: OnboardingBrandScreenProps<TSource>,
  brand: OnboardingBrandValue,
  labels: OnboardingBrandScreenLabels,
  setInternalBrand: (next: OnboardingBrandValue) => void,
  setAliasError: (msg: string) => void,
  setNameError: (msg: string) => void,
) => {
  const commitBrand = useCallback(
    (next: OnboardingBrandValue) => {
      if (props.brand === undefined) setInternalBrand(next);
      props.onChangeBrand?.(next);
    },
    [props, setInternalBrand],
  );

  const addAliasValue = useCallback(
    (rawAlias: string): boolean => {
      const cleaned = rawAlias.trim();
      if (!cleaned) return false;
      if (hasBrandAlias(brand.aliases, cleaned)) {
        setAliasError(labels.aliasDuplicateError);
        return false;
      }
      setAliasError("");
      commitBrand({ ...brand, aliases: [...brand.aliases, cleaned] });
      return true;
    },
    [brand, commitBrand, labels.aliasDuplicateError, setAliasError],
  );

  const removeAliasValue = useCallback(
    (alias: string) => {
      commitBrand({ ...brand, aliases: brand.aliases.filter((item) => item !== alias) });
    },
    [brand, commitBrand],
  );

  const handleContinue = useCallback(() => {
    if (!brand.companyName.trim()) {
      setNameError(labels.companyNameError);
      return;
    }
    setNameError("");
    props.onContinue?.({ ...brand, companyName: brand.companyName.trim() });
  }, [brand, labels.companyNameError, props, setNameError]);

  return { commitBrand, addAliasValue, removeAliasValue, handleContinue };
};

const useOnboardingBrandState = <TSource,>(props: OnboardingBrandScreenProps<TSource>) => {
  const adapted = useAdaptedData<OnboardingBrandScreenData, TSource>(props);
  const model = useMemo<OnboardingBrandScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo<OnboardingBrandScreenLabels>(
    () => ({ ...DEFAULT_ONBOARDING_BRAND_LABELS, ...props.labels }),
    [props.labels],
  );
  const [internalBrand, setInternalBrand] = useState<OnboardingBrandValue>(() =>
    buildInitialBrandValue(model, props.defaultBrand),
  );
  const brand = props.brand ?? internalBrand;
  const [aliasInput, setAliasInput] = useState("");
  const [aliasError, setAliasError] = useState("");
  const [nameError, setNameError] = useState("");
  const actions = useBrandMutations(
    props,
    brand,
    labels,
    setInternalBrand,
    setAliasError,
    setNameError,
  );

  const handleAddAlias = useCallback(() => {
    if (actions.addAliasValue(aliasInput)) setAliasInput("");
  }, [actions, aliasInput]);

  return {
    model,
    labels,
    brand,
    aliasInput,
    setAliasInput,
    aliasError,
    setAliasError,
    nameError,
    setNameError,
    ...actions,
    handleAddAlias,
    resolvedStatus: resolveDataStatus(props.status, isOnboardingBrandDataEmpty(adapted)),
  };
};

const OnboardingBrandBody = <TSource,>({
  state,
  onBack,
  formatValue,
}: {
  state: ReturnType<typeof useOnboardingBrandState<TSource>>;
  onBack?: () => void;
  formatValue?: (value: number) => string;
}) => (
  <div className="grid min-h-0 flex-1 grid-cols-1 bg-card @[880px]:grid-cols-[minmax(360px,48%)_minmax(0,1fr)]">
    <OnboardingBrandFormPane
      stepBadge={state.model.stepBadge}
      title={state.model.title}
      subtitle={state.model.subtitle}
      sourceDomain={state.model.sourceDomain}
      brand={state.brand}
      recommendedAliases={state.model.recommendedAliases ?? []}
      aliasInput={state.aliasInput}
      aliasError={state.aliasError}
      nameError={state.nameError}
      labels={state.labels}
      onCompanyNameChange={(companyName) => {
        if (state.nameError) state.setNameError("");
        state.commitBrand({ ...state.brand, companyName });
      }}
      onGreetingChange={(greeting) => state.commitBrand({ ...state.brand, greeting })}
      onAliasInputChange={(value) => {
        state.setAliasInput(value);
        if (state.aliasError) state.setAliasError("");
      }}
      onAddAlias={state.handleAddAlias}
      onAdoptAlias={state.addAliasValue}
      onRemoveAlias={state.removeAliasValue}
      onBack={onBack}
      onContinue={state.handleContinue}
    />
    <OnboardingBrandPreviewPane
      brand={state.brand}
      samplePrompt={state.model.samplePrompt}
      labels={state.labels}
      formatValue={formatValue}
    />
  </div>
);

export const OnboardingBrandScreen = <TSource = OnboardingBrandScreenData,>(
  props: OnboardingBrandScreenProps<TSource>,
) => {
  const s = useOnboardingBrandState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripOnboardingBrandProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="onboarding-brand-screen"
      className={cn(onboardingBrandRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
    >
      <DataState
        status={s.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={s.labels}
        className="flex min-h-0 flex-1 flex-col"
      >
        <OnboardingBrandBody state={s} onBack={props.onBack} formatValue={props.formatValue} />
      </DataState>
    </div>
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
