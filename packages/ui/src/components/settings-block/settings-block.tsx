"use client";

/**
 * SettingsBlock：组合 Card、SpringSelect、DrawCheckbox、AvatarStack 与 Button 的分节设置区块。
 * 区域选项与协作成员由使用者经 data（可配 adapter）提供，偏好值支持受控与非受控。
 */
import { cn } from "@matt-ui/utils";
import { useMemo, type ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../card/index.js";
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
  type DataStatusProps,
} from "../data-state/index.js";
import { Separator } from "../separator/index.js";
import {
  CollaboratorsSection,
  NotificationRows,
  RegionSection,
  SettingsFooter,
} from "./settings-block-parts.js";
import { DEFAULT_SETTINGS_BLOCK_LABELS, useSettingsDraft } from "./settings-block.model.js";
import type {
  SettingsBlockData,
  SettingsBlockLabels,
  SettingsBlockProps,
  SettingsBlockVariant,
  WorkspaceSettingsState,
} from "./settings-block.types.js";
import { settingsCardVariants } from "./settings-block.variants.js";

interface SettingsBodyProps {
  data: SettingsBlockData;
  draft: WorkspaceSettingsState;
  variant: SettingsBlockVariant;
  compact: boolean;
  labels: SettingsBlockLabels;
  onUpdate: (patch: Partial<WorkspaceSettingsState>) => void;
}

const SettingsBody = ({ data, draft, variant, compact, labels, onUpdate }: SettingsBodyProps) => {
  const divider = variant !== "sectioned" && <Separator />;
  return (
    <div className={cn("flex flex-col", compact ? "gap-3.5" : "gap-5")}>
      <RegionSection
        region={draft.region}
        regions={data.regions}
        variant={variant}
        compact={compact}
        labels={labels}
        onChange={(region) => onUpdate({ region })}
      />
      {data.members.length > 0 && (
        <>
          {divider}
          <CollaboratorsSection
            members={data.members}
            variant={variant}
            compact={compact}
            labels={labels}
          />
        </>
      )}
      {divider}
      <NotificationRows
        releaseAlert={draft.releaseAlert}
        auditAlert={draft.auditAlert}
        variant={variant}
        compact={compact}
        labels={labels}
        onReleaseChange={(releaseAlert) => onUpdate({ releaseAlert })}
        onAuditChange={(auditAlert) => onUpdate({ auditAlert })}
      />
    </div>
  );
};

/** 剥离组件自有属性，其余原生属性透传到根节点 */
const nativeProps = <TSource,>(props: SettingsBlockProps<TSource>) => {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    variant: _variant,
    title: _title,
    description: _description,
    value: _value,
    defaultValue: _defaultValue,
    onValueChange: _onValueChange,
    compact: _compact,
    labels: _labels,
    onSave: _onSave,
    onReset: _onReset,
    className: _className,
    ...rest
  } = props;
  return rest;
};

const SettingsHeader = ({
  title,
  description,
  compact,
}: Pick<SettingsBlockProps, "title" | "description"> & { compact: boolean }) =>
  title || description ? (
    <CardHeader className={cn(compact && "px-5 pt-5 pb-2")}>
      {title && <CardTitle>{title}</CardTitle>}
      {description && <CardDescription>{description}</CardDescription>}
    </CardHeader>
  ) : null;

/** 数据区域：非成功态由 DataState 渲染状态视图，成功态渲染设置分节 */
const SettingsDataRegion = ({
  props,
  status,
  compact,
  labels,
  children,
}: {
  props: DataStatusProps;
  status: DataStatus;
  compact: boolean;
  labels: SettingsBlockLabels;
  children: ReactNode;
}) => (
  <CardContent className={cn(compact && "px-5 py-2.5")}>
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
      skeletonRows={4}
    >
      {children}
    </DataState>
  </CardContent>
);

export function SettingsBlock<TSource = SettingsBlockData>(props: SettingsBlockProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(
    props.status,
    !data || (data.regions.length === 0 && data.members.length === 0),
  );
  const variant = props.variant ?? "default";
  const compact = props.compact ?? false;
  const labels = useMemo(
    () => ({ ...DEFAULT_SETTINGS_BLOCK_LABELS, ...props.labels }),
    [props.labels],
  );
  const settings = useSettingsDraft(props);
  const ready = status === "success" ? data : undefined;

  return (
    <Card
      {...nativeProps(props)}
      data-slot="settings-block"
      data-variant={variant}
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(settingsCardVariants({ variant }), props.className)}
    >
      <SettingsHeader title={props.title} description={props.description} compact={compact} />
      <SettingsDataRegion props={props} status={status} compact={compact} labels={labels}>
        {ready && (
          <SettingsBody
            data={ready}
            draft={settings.draft}
            variant={variant}
            compact={compact}
            labels={labels}
            onUpdate={settings.update}
          />
        )}
      </SettingsDataRegion>
      {ready && props.onSave && (
        <SettingsFooter
          dirty={settings.dirty}
          saved={settings.saved}
          labels={labels}
          onReset={settings.reset}
          onSave={settings.save}
        />
      )}
    </Card>
  );
}
