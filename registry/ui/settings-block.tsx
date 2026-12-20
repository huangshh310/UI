// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * SettingsBlock：组合 Card、SpringSelect、DrawCheckbox、AvatarStack 与 Button 的分节设置区块。
 * 区域选项与协作成员由使用者经 data（可配 adapter）提供，偏好值支持受控与非受控。
 */

import { AvatarStack, type AvatarStackItem } from "@/components/ui/avatar-stack";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { DrawCheckbox } from "@/components/ui/draw-checkbox";
import { Separator } from "@/components/ui/separator";
import { SpringSelect, type SpringSelectOption } from "@/components/ui/spring-select";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { BellRing, Check, Globe, RotateCcw, ShieldCheck } from "lucide-react";
import { type ComponentProps, type ReactNode, useMemo, useState } from "react";

export const settingsCardVariants = cva("w-full max-w-3xl border border-solid", {
  variants: {
    variant: {
      default: "border-border/80 bg-card shadow-xs dark:border-white/10",
      elevated:
        "border-border/80 bg-card shadow-lg dark:border-white/12 dark:shadow-[0_18px_40px_rgba(0,0,0,0.42)]",
      sectioned:
        "border-border/80 bg-secondary/35 shadow-none dark:border-white/10 dark:bg-background/80",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

export const settingsSectionVariants = cva("transition-colors", {
  variants: {
    variant: {
      default: "",
      elevated: "",
      sectioned:
        "rounded-2xl border border-solid border-border/80 bg-card shadow-xs dark:border-white/10",
    },
    compact: {
      true: "",
      false: "",
    },
  },
  compoundVariants: [
    { variant: "sectioned", compact: false, class: "p-4" },
    { variant: "sectioned", compact: true, class: "p-3" },
  ],
  defaultVariants: {
    variant: "default",
    compact: false,
  },
});
export type SettingsBlockVariant = "default" | "elevated" | "sectioned";

/** 可选部署区域：沿用 SpringSelect 选项结构（label、description、badge、dot 等） */
export type SettingsBlockRegion = SpringSelectOption;

/** 协作成员：沿用 AvatarStack 条目结构，status 为 "online" 时计入在线人数 */
export type SettingsBlockMember = AvatarStackItem;

/** SettingsBlock 的数据模型：由使用者提供的区域选项与协作成员 */
export interface SettingsBlockData {
  /** 可选部署区域 */
  regions: SettingsBlockRegion[];
  /** 拥有发布权限的协作成员；为空时不渲染成员分节 */
  members: SettingsBlockMember[];
}

/** 工作区偏好的表单值 */
export interface WorkspaceSettingsState {
  region: string;
  releaseAlert: boolean;
  auditAlert: boolean;
}

/** SettingsBlock 内部生成的文案；继承数据状态文案 */
export interface SettingsBlockLabels extends DataStateLabels {
  regionTitle: string;
  regionDescription: string;
  /** 区域选择器的可见标签与可访问名称 */
  regionField: string;
  membersTitle: string;
  membersOnline: (count: number) => string;
  membersSummary: (count: number) => string;
  notificationsTitle: string;
  releaseAlert: string;
  releaseAlertDescription: string;
  auditAlert: string;
  auditAlertDescription: string;
  /** 保存栏：存在未保存更改 */
  dirty: string;
  /** 保存栏：保存成功 */
  saved: string;
  /** 保存栏：无更改时的提示 */
  idle: string;
  reset: string;
  save: string;
}

export interface SettingsBlockBaseProps
  extends
    Omit<ComponentProps<"div">, "title" | "children" | "defaultValue" | "onChange" | "onReset">,
    DataStatusProps {
  /** 面板视觉风格：标准发丝单卡、浮层阴影或分节卡片组 */
  variant?: SettingsBlockVariant;
  /** 面板标题 */
  title?: ReactNode;
  /** 面板副标题描述 */
  description?: ReactNode;
  /** 受控偏好值 */
  value?: WorkspaceSettingsState;
  /** 非受控初始偏好值，未指定的字段：region 为 ""，告警开关为 true */
  defaultValue?: Partial<WorkspaceSettingsState>;
  /** 偏好值变化回调（编辑与重置都会触发） */
  onValueChange?: (value: WorkspaceSettingsState) => void;
  /** 紧凑密度模式 */
  compact?: boolean;
  /** 覆盖组件内部文案 */
  labels?: Partial<SettingsBlockLabels>;
  /** 点击保存时回调当前偏好值；未提供时不渲染保存栏 */
  onSave?: (value: WorkspaceSettingsState) => void;
  /** 重置到上次保存的值后回调 */
  onReset?: (value: WorkspaceSettingsState) => void;
}

export type SettingsBlockProps<TSource = SettingsBlockData> = SettingsBlockBaseProps &
  DataSourceProps<SettingsBlockData, TSource>;
const RegionSection = ({
  region,
  regions,
  variant,
  compact,
  labels,
  onChange,
}: {
  region: string;
  regions: SettingsBlockRegion[];
  variant: SettingsBlockVariant;
  compact: boolean;
  labels: SettingsBlockLabels;
  onChange: (next: string) => void;
}) => (
  <div
    data-slot="settings-block-region"
    className={cn(
      "grid grid-cols-1 items-center gap-3 sm:grid-cols-3",
      settingsSectionVariants({ variant, compact }),
    )}
  >
    <div>
      <p className="m-0 text-sm font-medium tracking-[-0.01em] text-foreground">
        {labels.regionTitle}
      </p>
      <p className="m-0 mt-0.5 text-xs text-muted-foreground">{labels.regionDescription}</p>
    </div>
    <div className="sm:col-span-2">
      <SpringSelect
        label={labels.regionField}
        size={compact ? "sm" : "md"}
        prefix={<Globe aria-hidden="true" className="size-4" />}
        options={regions}
        value={region || null}
        onValueChange={(next) => next && onChange(next)}
      />
    </div>
  </div>
);

const CollaboratorsSection = ({
  members,
  variant,
  compact,
  labels,
}: {
  members: SettingsBlockMember[];
  variant: SettingsBlockVariant;
  compact: boolean;
  labels: SettingsBlockLabels;
}) => {
  const onlineCount = members.filter((m) => m.status === "online").length;
  return (
    <div
      data-slot="settings-block-members"
      className={cn(
        "flex flex-wrap items-center justify-between gap-3",
        settingsSectionVariants({ variant, compact }),
      )}
    >
      <div>
        <div className="flex items-center gap-2">
          <p className="m-0 text-sm font-medium tracking-[-0.01em] text-foreground">
            {labels.membersTitle}
          </p>
          {onlineCount > 0 && (
            <Badge variant="success" size="sm" dot>
              {labels.membersOnline(onlineCount)}
            </Badge>
          )}
        </div>
        <p className="m-0 mt-0.5 text-xs text-muted-foreground">
          {labels.membersSummary(members.length)}
        </p>
      </div>
      <AvatarStack
        items={members.map((m) => ({
          ...m,
          initials: m.initials ?? Array.from(m.name.trim())[0]?.toUpperCase(),
        }))}
        max={4}
        size="sm"
      />
    </div>
  );
};

interface NotificationRowsProps {
  releaseAlert: boolean;
  auditAlert: boolean;
  variant: SettingsBlockVariant;
  compact: boolean;
  labels: SettingsBlockLabels;
  onReleaseChange: (next: boolean) => void;
  onAuditChange: (next: boolean) => void;
}

const NotificationRows = ({
  releaseAlert,
  auditAlert,
  variant,
  compact,
  labels,
  onReleaseChange,
  onAuditChange,
}: NotificationRowsProps) => {
  const shared = {
    variant: variant === "sectioned" ? "card" : "tile",
    controlPosition: "right",
    size: compact ? "sm" : "md",
  } as const;
  return (
    <div
      data-slot="settings-block-notifications"
      className={cn("flex flex-col", compact ? "gap-1.5" : "gap-2.5")}
    >
      <div className="px-1">
        <p className="m-0 text-xs font-medium tracking-[-0.01em] text-muted-foreground">
          {labels.notificationsTitle}
        </p>
      </div>
      <DrawCheckbox
        {...shared}
        icon={<BellRing aria-hidden="true" className="size-4" />}
        label={labels.releaseAlert}
        description={labels.releaseAlertDescription}
        checked={releaseAlert}
        onCheckedChange={onReleaseChange}
      />
      <DrawCheckbox
        {...shared}
        icon={<ShieldCheck aria-hidden="true" className="size-4" />}
        label={labels.auditAlert}
        description={labels.auditAlertDescription}
        checked={auditAlert}
        onCheckedChange={onAuditChange}
      />
    </div>
  );
};

const FooterStatus = ({
  dirty,
  saved,
  labels,
}: {
  dirty: boolean;
  saved: boolean;
  labels: SettingsBlockLabels;
}) => {
  if (dirty) {
    return (
      <>
        <span aria-hidden="true" className="size-1.5 rounded-full bg-signal" />
        <span>{labels.dirty}</span>
      </>
    );
  }
  if (saved) {
    return (
      <>
        <Check aria-hidden="true" className="size-3.5 text-success" />
        <span>{labels.saved}</span>
      </>
    );
  }
  return <span>{labels.idle}</span>;
};

const SettingsFooter = ({
  dirty,
  saved,
  labels,
  onReset,
  onSave,
}: {
  dirty: boolean;
  saved: boolean;
  labels: SettingsBlockLabels;
  onReset: () => void;
  onSave: () => void;
}) => (
  <CardFooter
    data-slot="settings-block-footer"
    muted
    className="flex-wrap gap-3 border-border/80 dark:border-white/10"
  >
    <output className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
      <FooterStatus dirty={dirty} saved={saved} labels={labels} />
    </output>
    <div className="flex items-center gap-2">
      {dirty && (
        <Button size="sm" variant="ghost" radius="pill" onClick={onReset}>
          <RotateCcw aria-hidden="true" className="size-3.5" />
          <span>{labels.reset}</span>
        </Button>
      )}
      <Button size="sm" variant="primary" radius="pill" disabled={!dirty} onClick={onSave}>
        {labels.save}
      </Button>
    </div>
  </CardFooter>
);
export const DEFAULT_SETTINGS_BLOCK_LABELS: SettingsBlockLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无可配置的区域与成员",
  regionTitle: "默认部署区域",
  regionDescription: "用于新建边缘函数与静态站点。",
  regionField: "部署区域",
  membersTitle: "协作成员",
  membersOnline: (count) => `${count} 人在线`,
  membersSummary: (count) => `当前共 ${count} 位拥有发布权限的成员。`,
  notificationsTitle: "通知与质量门禁",
  releaseAlert: "发布状态告警",
  releaseAlertDescription: "生产构建失败或回滚时第一时间通知。",
  auditAlert: "无障碍回归巡检",
  auditAlertDescription: "每日构建后自动发送双主题 axe 对比度摘要。",
  dirty: "有未保存的更改",
  saved: "设置已保存",
  idle: "更改将在保存后立即生效",
  reset: "重置",
  save: "保存设置",
};

const isSameSettings = (a: WorkspaceSettingsState, b: WorkspaceSettingsState) =>
  a.region === b.region && a.releaseAlert === b.releaseAlert && a.auditAlert === b.auditAlert;

type DraftOptions = Pick<
  SettingsBlockBaseProps,
  "value" | "defaultValue" | "onValueChange" | "onSave" | "onReset"
>;

/**
 * 草稿与已保存快照：受控时草稿即 value。
 * 外部替换 value（不是本组件刚回报的值，例如异步载入了服务端配置）时，
 * 已保存快照同步为该值，避免重置回到过期的初始快照。
 */
const useSettingsDraft = ({
  value,
  defaultValue,
  onValueChange,
  onSave,
  onReset,
}: DraftOptions) => {
  const [inner, setInner] = useState<WorkspaceSettingsState>(() => ({
    region: "",
    releaseAlert: true,
    auditAlert: true,
    ...defaultValue,
  }));
  const draft = value ?? inner;
  const [committed, setCommitted] = useState(draft);
  const [saved, setSaved] = useState(false);
  const [emitted, setEmitted] = useState<WorkspaceSettingsState>();
  const [seenValue, setSeenValue] = useState(value);

  if (value !== seenValue) {
    setSeenValue(value);
    if (value && !(emitted && isSameSettings(value, emitted))) {
      setCommitted(value);
      setSaved(false);
    }
  }

  const emit = (next: WorkspaceSettingsState) => {
    if (value === undefined) setInner(next);
    setEmitted(next);
    setSaved(false);
    onValueChange?.(next);
  };

  return {
    draft,
    saved,
    dirty: !isSameSettings(draft, committed),
    update: (patch: Partial<WorkspaceSettingsState>) => emit({ ...draft, ...patch }),
    reset: () => {
      emit(committed);
      onReset?.(committed);
    },
    save: () => {
      setCommitted(draft);
      setSaved(true);
      onSave?.(draft);
    },
  };
};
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
