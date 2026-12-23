// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  AppShell,
  type AppShellData,
  type AppShellFrameVariant,
} from "@/components/ui/app-shell-inset";
import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { AlertTriangle, Check, Globe, Trash2 } from "lucide-react";
import { type ComponentProps, type FormEvent, useCallback, useId, useMemo, useState } from "react";

export const settingsGeneralRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false:
          "min-h-[640px] overflow-hidden rounded-2xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const settingsGeneralNavItemVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 px-2.5 py-1.5 text-left text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
        false: "bg-transparent text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const settingsGeneralBadgeVariants = cva(
  "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 text-[11px] font-medium leading-none",
  {
    variants: {
      tone: {
        success: "bg-success/12 text-success",
        warning: "bg-warning/14 text-warning",
        destructive: "bg-destructive/12 text-destructive",
        muted: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { tone: "muted" },
  },
);

export const settingsGeneralScrollClass =
  "flex min-h-0 flex-1 flex-col overflow-y-auto bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const settingsGeneralCardClass =
  "box-border flex min-w-0 flex-col overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]";

export const settingsGeneralDangerCardClass =
  "box-border flex min-w-0 flex-col overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-destructive)]";

export const settingsGeneralRowClass =
  "grid grid-cols-1 items-start gap-2 px-4 py-3.5 @[600px]:grid-cols-[200px_minmax(0,1fr)] @[600px]:gap-4";

export const settingsGeneralInputClass =
  "box-border h-8 w-full rounded-md border-0 bg-card px-2.5 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const settingsGeneralTextareaClass =
  "box-border min-h-28 w-full resize-y rounded-lg border-0 bg-card p-3 text-xs leading-relaxed text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const settingsGeneralPrimaryBtnClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

export const settingsGeneralDangerSolidBtnClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-card px-3 text-xs font-medium text-destructive shadow-[0_0_0_0.5px_var(--ui-destructive)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";
export interface SettingsGeneralNavSection {
  id: string;
  label: string;
  group?: string;
  badge?: string;
  description?: string;
}

export interface SettingsGeneralWorkspaceProfile {
  monogram: string;
  name: string;
  slug: string;
  urlPrefix?: string;
  description?: string;
}

export interface SettingsGeneralAssistantContext {
  summary: string;
  guidelines?: string;
  maxLength?: number;
  updatedAt?: string;
}

export interface SettingsGeneralDangerZone {
  description?: string;
  consequences?: readonly string[];
  confirmTargetName?: string;
}

export interface SettingsGeneralWorkspacePayload {
  monogram: string;
  name: string;
  slug: string;
}

export interface SettingsGeneralContextPayload {
  summary: string;
}

export interface SettingsGeneralScreenData {
  title?: string;
  subtitle?: string;
  settingsNavTitle?: string;
  settingsSections?: readonly SettingsGeneralNavSection[];
  activeSettingsSection?: string;
  workspace?: SettingsGeneralWorkspaceProfile;
  assistantContext?: SettingsGeneralAssistantContext;
  dangerZone?: SettingsGeneralDangerZone;
}

export interface SettingsGeneralScreenLabels extends DataStateLabels {
  defaultTitle: string;
  settingsNavLabel: string;
  settingsNavHeading: string;
  workspaceSectionTitle: string;
  workspaceSectionDescription: string;
  workspaceFieldsetLegend: string;
  monogramFieldLabel: string;
  monogramFieldHint: string;
  monogramPlaceholder: string;
  workspaceNameFieldLabel: string;
  workspaceNameFieldHint: string;
  workspaceNamePlaceholder: string;
  workspaceSlugFieldLabel: string;
  workspaceSlugFieldHint: string;
  workspaceSlugPlaceholder: string;
  workspaceUrlPreviewLabel: string;
  workspaceNameRequiredError: string;
  workspaceSlugInvalidError: string;
  saveWorkspaceAction: string;
  workspaceSavedHint: string;
  contextSectionTitle: string;
  contextSectionDescription: string;
  contextFieldLabel: string;
  contextFieldPlaceholder: string;
  contextUpdatedPrefix: (time: string) => string;
  contextCharCount: (current: string, max: string) => string;
  saveContextAction: string;
  contextSavedHint: string;
  dangerSectionTitle: string;
  dangerSectionDescription: string;
  deleteWorkspaceTitle: string;
  deleteWorkspaceDescription: string;
  deleteConfirmInputLabel: string;
  deleteConfirmHint: (workspaceName: string) => string;
  deleteConfirmPlaceholder: (workspaceName: string) => string;
  deleteWorkspaceAction: string;
  deletedWorkspaceHint: string;
}

export interface SettingsGeneralScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  activeSettingsSection?: string;
  defaultActiveSettingsSection?: string;
  onSelectSettingsSection?: (sectionId: string) => void;
  onSaveWorkspace?: (payload: SettingsGeneralWorkspacePayload) => void;
  onSaveContext?: (payload: SettingsGeneralContextPayload) => void;
  onDeleteWorkspace?: (workspaceName: string) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<SettingsGeneralScreenLabels>;
}

export type SettingsGeneralScreenProps<TSource = SettingsGeneralScreenData> =
  SettingsGeneralScreenBaseProps & DataSourceProps<SettingsGeneralScreenData, TSource>;
const DEFAULT_SETTINGS_GENERAL_LABELS: SettingsGeneralScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "工作区通用设置",
  settingsNavLabel: "系统设置分组导航",
  settingsNavHeading: "设置",
  workspaceSectionTitle: "工作区基本信息",
  workspaceSectionDescription: "配置工作区图标字标、显示名称以及成员访问使用的专属地址路径。",
  workspaceFieldsetLegend: "工作区标识与访问地址表单",
  monogramFieldLabel: "图标字标",
  monogramFieldHint: "展示在左侧导航与切换器中的 1 至 2 位字符标识。",
  monogramPlaceholder: "例如：NS",
  workspaceNameFieldLabel: "工作区名称",
  workspaceNameFieldHint: "用于团队切换器、邀请邮件与计费对账单展示。",
  workspaceNamePlaceholder: "输入工作区名称",
  workspaceSlugFieldLabel: "工作区访问地址（Slug）",
  workspaceSlugFieldHint: "仅支持小写字母、数字与连字符，长度 1 至 50 位。",
  workspaceSlugPlaceholder: "nova-studio",
  workspaceUrlPreviewLabel: "访问预览",
  workspaceNameRequiredError: "工作区名称不能为空。",
  workspaceSlugInvalidError: "访问路径仅允许小写字母、数字与非首尾连字符（1–50 位）。",
  saveWorkspaceAction: "保存工作区信息",
  workspaceSavedHint: "工作区信息已保存",
  contextSectionTitle: "企业背景上下文",
  contextSectionDescription:
    "向 AI 助手提供组织业务背景、行业术语、产品定位与协作风格，使全工作区对话更贴合实际场景。",
  contextFieldLabel: "面向 AI 助手的企业背景说明",
  contextFieldPlaceholder: "描述团队所在行业、核心产品、常用缩写术语、输出语言与合规要求…",
  contextUpdatedPrefix: (time) => `最近更新：${time}`,
  contextCharCount: (current, max) => `${current} / ${max} 字`,
  saveContextAction: "保存企业上下文",
  contextSavedHint: "企业上下文已保存",
  dangerSectionTitle: "危险区域",
  dangerSectionDescription:
    "删除工作区后，其下所有对话记录、知识库文档、集成配置与成员关联将被永久清除。",
  deleteWorkspaceTitle: "删除此工作区",
  deleteWorkspaceDescription: "该操作不可撤销，请确认已导出所有必要业务数据后再执行。",
  deleteConfirmInputLabel: "确认工作区名称",
  deleteConfirmHint: (workspaceName) => `请输入完整工作区名称「${workspaceName}」以激活删除按钮。`,
  deleteConfirmPlaceholder: (workspaceName) => `请输入 ${workspaceName}`,
  deleteWorkspaceAction: "删除工作区",
  deletedWorkspaceHint: "已提交工作区删除请求",
};

const isSettingsGeneralDataEmpty = (data?: SettingsGeneralScreenData): boolean => {
  if (!data) return true;
  return !data.workspace && !data.assistantContext && !data.dangerZone;
};

const formatSettingsGeneralNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const isValidSettingsGeneralSlug = (slug: string): boolean => {
  const trimmed = slug.trim();
  if (trimmed.length === 0 || trimmed.length > 50) return false;
  return /^[a-z0-9](?:[a-z0-9-]{0,48}[a-z0-9])?$/.test(trimmed);
};

const normalizeSettingsGeneralMonogram = (monogram: string, fallbackName: string): string => {
  const cleaned = monogram.trim().slice(0, 2).toUpperCase();
  if (cleaned.length > 0) return cleaned;
  const fromName = fallbackName.trim().slice(0, 1).toUpperCase();
  return fromName || "W";
};

interface SettingsGeneralNavGroup {
  group: string;
  items: readonly SettingsGeneralNavSection[];
}

const groupSettingsGeneralSections = (
  sections: readonly SettingsGeneralNavSection[],
): readonly SettingsGeneralNavGroup[] => {
  const order: string[] = [];
  const buckets = new Map<string, SettingsGeneralNavSection[]>();
  for (const section of sections) {
    const key = section.group ?? "";
    const existing = buckets.get(key);
    if (existing) {
      existing.push(section);
    } else {
      order.push(key);
      buckets.set(key, [section]);
    }
  }
  return order.map((group) => ({ group, items: buckets.get(group) ?? [] }));
};

const useSettingsGeneralControlledState = <T,>(
  controlled: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): readonly [T, (next: T) => void] => {
  const [internal, setInternal] = useState<T>(defaultValue);
  const value = controlled !== undefined ? controlled : internal;
  const setValue = useCallback(
    (next: T) => {
      if (controlled === undefined) setInternal(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [value, setValue] as const;
};

const stripSettingsGeneralProps = (
  props: SettingsGeneralScreenBaseProps & { data?: unknown; adapter?: unknown },
) => {
  const {
    data: _dt,
    adapter: _ad,
    status: _st,
    error: _err,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    shell: _sh,
    shellData: _sd,
    activeSettingsSection: _ass,
    defaultActiveSettingsSection: _dass,
    onSelectSettingsSection: _osss,
    onSaveWorkspace: _osw,
    onSaveContext: _osc,
    onDeleteWorkspace: _odw,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
interface SettingsGeneralSidebarProps {
  heading?: string;
  sections: readonly SettingsGeneralNavSection[];
  activeSectionId: string;
  labels: SettingsGeneralScreenLabels;
  onSelectSection: (sectionId: string) => void;
}

const SettingsGeneralNavGroupBlock = ({
  group,
  activeSectionId,
  onSelectSection,
}: {
  group: SettingsGeneralNavGroup;
  activeSectionId: string;
  onSelectSection: (sectionId: string) => void;
}) => (
  <div className="flex flex-col gap-1">
    {group.group && (
      <p className="m-0 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">{group.group}</p>
    )}
    <div className="flex flex-wrap gap-1 @[760px]:flex-col">
      {group.items.map((item) => {
        const isActive = item.id === activeSectionId;
        return (
          <button
            key={item.id}
            type="button"
            aria-current={isActive ? "page" : undefined}
            onClick={() => onSelectSection(item.id)}
            className={settingsGeneralNavItemVariants({ active: isActive })}
          >
            <span className="truncate">{item.label}</span>
            {item.badge && (
              <span className="shrink-0 rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  </div>
);

const SettingsGeneralSidebar = ({
  heading,
  sections,
  activeSectionId,
  labels,
  onSelectSection,
}: SettingsGeneralSidebarProps) => {
  const navId = useId();
  if (sections.length === 0) return null;
  const groups = groupSettingsGeneralSections(sections);

  return (
    <div
      data-slot="settings-general-sidebar"
      className="box-border flex shrink-0 flex-col gap-3 border-b border-border/50 bg-secondary/35 p-3 @[760px]:border-r @[760px]:border-b-0 @[760px]:p-4"
    >
      <p className="m-0 px-2 text-xs font-semibold text-foreground">
        {heading ?? labels.settingsNavHeading}
      </p>
      <nav aria-label={`${labels.settingsNavLabel} (${navId})`} className="flex flex-col gap-3">
        {groups.map((group) => (
          <SettingsGeneralNavGroupBlock
            key={group.group || "default"}
            group={group}
            activeSectionId={activeSectionId}
            onSelectSection={onSelectSection}
          />
        ))}
      </nav>
    </div>
  );
};

interface SettingsGeneralHeaderProps {
  title?: string;
  subtitle?: string;
  labels: SettingsGeneralScreenLabels;
}

const SettingsGeneralHeader = ({ title, subtitle, labels }: SettingsGeneralHeaderProps) => (
  <header
    data-slot="settings-general-header"
    className="flex flex-col gap-1 border-b border-border/50 pb-4"
  >
    <h2 className="m-0 text-lg font-semibold tracking-tight text-foreground">
      {title ?? labels.defaultTitle}
    </h2>
    {subtitle && <p className="m-0 text-xs text-muted-foreground">{subtitle}</p>}
  </header>
);
const GeneralWorkspaceMonogramRow = ({
  monogram,
  workspaceName,
  labels,
  onChange,
}: {
  monogram: string;
  workspaceName: string;
  labels: SettingsGeneralScreenLabels;
  onChange: (value: string) => void;
}) => {
  const inputId = useId();
  const preview = normalizeSettingsGeneralMonogram(monogram, workspaceName);

  return (
    <div className={settingsGeneralRowClass}>
      <div className="flex flex-col gap-0.5">
        <label htmlFor={inputId} className="text-xs font-medium text-foreground">
          {labels.monogramFieldLabel}
        </label>
        <p className="m-0 text-[11px] text-muted-foreground">{labels.monogramFieldHint}</p>
      </div>
      <div className="flex items-center gap-3">
        <span
          data-slot="settings-general-monogram-preview"
          aria-hidden="true"
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary font-mono text-xs font-semibold text-primary-foreground"
        >
          {preview}
        </span>
        <input
          id={inputId}
          type="text"
          maxLength={2}
          value={monogram}
          placeholder={labels.monogramPlaceholder}
          onChange={(event) => onChange(event.target.value)}
          className={cn(settingsGeneralInputClass, "max-w-36 font-mono uppercase")}
        />
      </div>
    </div>
  );
};

const GeneralWorkspaceNameRow = ({
  name,
  labels,
  onChange,
}: {
  name: string;
  labels: SettingsGeneralScreenLabels;
  onChange: (value: string) => void;
}) => {
  const inputId = useId();
  return (
    <div className={settingsGeneralRowClass}>
      <div className="flex flex-col gap-0.5">
        <label htmlFor={inputId} className="text-xs font-medium text-foreground">
          {labels.workspaceNameFieldLabel}
        </label>
        <p className="m-0 text-[11px] text-muted-foreground">{labels.workspaceNameFieldHint}</p>
      </div>
      <input
        id={inputId}
        type="text"
        value={name}
        placeholder={labels.workspaceNamePlaceholder}
        onChange={(event) => onChange(event.target.value)}
        className={settingsGeneralInputClass}
      />
    </div>
  );
};

const GeneralWorkspaceSlugRow = ({
  slug,
  urlPrefix,
  labels,
  onChange,
}: {
  slug: string;
  urlPrefix: string;
  labels: SettingsGeneralScreenLabels;
  onChange: (value: string) => void;
}) => {
  const inputId = useId();
  return (
    <div className={settingsGeneralRowClass}>
      <div className="flex flex-col gap-0.5">
        <label htmlFor={inputId} className="text-xs font-medium text-foreground">
          {labels.workspaceSlugFieldLabel}
        </label>
        <p className="m-0 text-[11px] text-muted-foreground">{labels.workspaceSlugFieldHint}</p>
      </div>
      <div className="flex flex-col gap-1.5">
        <div className="flex min-w-0 items-center overflow-hidden rounded-md bg-card shadow-[0_0_0_0.5px_var(--ui-border)] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring">
          <span className="inline-flex h-8 shrink-0 items-center gap-1 border-r border-border/50 bg-secondary/45 px-2.5 font-mono text-[11px] text-muted-foreground">
            <Globe className="size-3 shrink-0" aria-hidden="true" />
            {urlPrefix}
          </span>
          <input
            id={inputId}
            type="text"
            value={slug}
            placeholder={labels.workspaceSlugPlaceholder}
            onChange={(event) => onChange(event.target.value)}
            className="box-border h-8 min-w-0 flex-1 border-0 bg-transparent px-2.5 font-mono text-xs text-foreground outline-none placeholder:text-muted-foreground"
          />
        </div>
        <span className="font-mono text-[11px] text-muted-foreground">
          {labels.workspaceUrlPreviewLabel}：{urlPrefix}
          {slug.trim() || labels.workspaceSlugPlaceholder}
        </span>
      </div>
    </div>
  );
};

const validateGeneralWorkspaceInput = (
  name: string,
  slug: string,
  labels: SettingsGeneralScreenLabels,
): string => {
  if (!name.trim()) return labels.workspaceNameRequiredError;
  if (!isValidSettingsGeneralSlug(slug)) return labels.workspaceSlugInvalidError;
  return "";
};

const useGeneralWorkspaceForm = (
  workspace: SettingsGeneralWorkspaceProfile | undefined,
  labels: SettingsGeneralScreenLabels,
  onSaveWorkspace: (payload: SettingsGeneralWorkspacePayload) => void,
) => {
  const [monogram, setMonogram] = useState(workspace?.monogram ?? "");
  const [name, setName] = useState(workspace?.name ?? "");
  const [slug, setSlug] = useState(workspace?.slug ?? "");
  const [saved, setSaved] = useState(false);
  const [validationError, setValidationError] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const error = validateGeneralWorkspaceInput(name, slug, labels);
    if (error) {
      setValidationError(error);
      setSaved(false);
      return;
    }
    const trimmedName = name.trim();
    const normalizedMonogram = normalizeSettingsGeneralMonogram(monogram, trimmedName);
    setValidationError("");
    setMonogram(normalizedMonogram);
    onSaveWorkspace({ monogram: normalizedMonogram, name: trimmedName, slug: slug.trim() });
    setSaved(true);
  };

  const resetFeedback = () => {
    setSaved(false);
    setValidationError("");
  };

  return {
    monogram,
    name,
    slug,
    saved,
    validationError,
    setMonogram: (value: string) => {
      setMonogram(value);
      setSaved(false);
    },
    setName: (value: string) => {
      setName(value);
      resetFeedback();
    },
    setSlug: (value: string) => {
      setSlug(value);
      resetFeedback();
    },
    handleSubmit,
  };
};

const GeneralWorkspaceSectionHeader = ({ labels }: { labels: SettingsGeneralScreenLabels }) => (
  <div className="flex flex-col gap-0.5">
    <h2 className="m-0 text-sm font-semibold text-foreground">{labels.workspaceSectionTitle}</h2>
    <p className="m-0 text-xs text-muted-foreground">{labels.workspaceSectionDescription}</p>
  </div>
);

const GeneralWorkspaceFooter = ({
  validationError,
  saved,
  labels,
}: {
  validationError: string;
  saved: boolean;
  labels: SettingsGeneralScreenLabels;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/50 px-4 py-3">
    <div className="min-h-4 text-xs">
      {validationError && (
        <span role="alert" className="text-destructive">
          {validationError}
        </span>
      )}
      {!validationError && saved && (
        <span className="inline-flex items-center gap-1 text-success">
          <Check className="size-3.5" aria-hidden="true" />
          {labels.workspaceSavedHint}
        </span>
      )}
    </div>
    <button
      type="submit"
      data-slot="settings-general-save-workspace"
      className={settingsGeneralPrimaryBtnClass}
    >
      {labels.saveWorkspaceAction}
    </button>
  </div>
);

interface SettingsGeneralWorkspaceSectionProps {
  workspace?: SettingsGeneralWorkspaceProfile;
  labels: SettingsGeneralScreenLabels;
  onSaveWorkspace: (payload: SettingsGeneralWorkspacePayload) => void;
}

const SettingsGeneralWorkspaceSection = ({
  workspace,
  labels,
  onSaveWorkspace,
}: SettingsGeneralWorkspaceSectionProps) => {
  const form = useGeneralWorkspaceForm(workspace, labels, onSaveWorkspace);
  if (!workspace) return null;
  const urlPrefix = workspace.urlPrefix ?? "https://app.nova.example/";

  return (
    <section
      data-slot="settings-general-workspace-section"
      className="flex min-w-0 flex-col gap-2.5"
    >
      <GeneralWorkspaceSectionHeader labels={labels} />
      <form onSubmit={form.handleSubmit} className={settingsGeneralCardClass}>
        <fieldset className="m-0 flex flex-col divide-y divide-border/50 border-0 p-0">
          <legend className="sr-only">{labels.workspaceFieldsetLegend}</legend>
          <GeneralWorkspaceMonogramRow
            monogram={form.monogram}
            workspaceName={form.name}
            labels={labels}
            onChange={form.setMonogram}
          />
          <GeneralWorkspaceNameRow name={form.name} labels={labels} onChange={form.setName} />
          <GeneralWorkspaceSlugRow
            slug={form.slug}
            urlPrefix={urlPrefix}
            labels={labels}
            onChange={form.setSlug}
          />
        </fieldset>
        <GeneralWorkspaceFooter
          validationError={form.validationError}
          saved={form.saved}
          labels={labels}
        />
      </form>
    </section>
  );
};
const GeneralContextHeader = ({ labels }: { labels: SettingsGeneralScreenLabels }) => (
  <div className="flex flex-col gap-0.5">
    <h2 className="m-0 text-sm font-semibold text-foreground">{labels.contextSectionTitle}</h2>
    <p className="m-0 text-xs text-muted-foreground">{labels.contextSectionDescription}</p>
  </div>
);

const GeneralContextField = ({
  summary,
  maxLength,
  guidelines,
  labels,
  formatValue,
  onChange,
}: {
  summary: string;
  maxLength: number;
  guidelines?: string;
  labels: SettingsGeneralScreenLabels;
  formatValue?: (value: number) => string;
  onChange: (value: string) => void;
}) => {
  const textareaId = useId();
  const countText = labels.contextCharCount(
    formatSettingsGeneralNumber(summary.length, formatValue),
    formatSettingsGeneralNumber(maxLength, formatValue),
  );

  return (
    <div className="flex flex-col gap-1.5 px-4 py-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={textareaId} className="text-xs font-medium text-foreground">
          {labels.contextFieldLabel}
        </label>
        <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
          {countText}
        </span>
      </div>
      <textarea
        id={textareaId}
        rows={5}
        maxLength={maxLength}
        value={summary}
        placeholder={labels.contextFieldPlaceholder}
        onChange={(event) => onChange(event.target.value)}
        className={settingsGeneralTextareaClass}
      />
      {guidelines && <p className="m-0 text-[11px] text-muted-foreground">{guidelines}</p>}
    </div>
  );
};

const GeneralContextFooter = ({
  saved,
  updatedAt,
  labels,
}: {
  saved: boolean;
  updatedAt?: string;
  labels: SettingsGeneralScreenLabels;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/50 px-4 py-3">
    <div className="min-h-4 text-xs text-muted-foreground">
      {saved ? (
        <span className="inline-flex items-center gap-1 text-success">
          <Check className="size-3.5" aria-hidden="true" />
          {labels.contextSavedHint}
        </span>
      ) : (
        updatedAt && (
          <span className="font-mono text-[11px] tabular-nums">
            {labels.contextUpdatedPrefix(updatedAt)}
          </span>
        )
      )}
    </div>
    <button
      type="submit"
      data-slot="settings-general-save-context"
      className={settingsGeneralPrimaryBtnClass}
    >
      {labels.saveContextAction}
    </button>
  </div>
);

interface SettingsGeneralContextSectionProps {
  assistantContext?: SettingsGeneralAssistantContext;
  labels: SettingsGeneralScreenLabels;
  formatValue?: (value: number) => string;
  onSaveContext: (payload: SettingsGeneralContextPayload) => void;
}

const SettingsGeneralContextSection = ({
  assistantContext,
  labels,
  formatValue,
  onSaveContext,
}: SettingsGeneralContextSectionProps) => {
  const [summary, setSummary] = useState(assistantContext?.summary ?? "");
  const [saved, setSaved] = useState(false);

  if (!assistantContext) return null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSaveContext({ summary: summary.trim() });
    setSaved(true);
  };

  return (
    <section data-slot="settings-general-context-section" className="flex min-w-0 flex-col gap-2.5">
      <GeneralContextHeader labels={labels} />
      <form onSubmit={handleSubmit} className={settingsGeneralCardClass}>
        <GeneralContextField
          summary={summary}
          maxLength={assistantContext.maxLength ?? 2000}
          guidelines={assistantContext.guidelines}
          labels={labels}
          formatValue={formatValue}
          onChange={(value) => {
            setSummary(value);
            setSaved(false);
          }}
        />
        <GeneralContextFooter
          saved={saved}
          updatedAt={assistantContext.updatedAt}
          labels={labels}
        />
      </form>
    </section>
  );
};
interface SettingsGeneralDangerSectionProps {
  dangerZone?: SettingsGeneralDangerZone;
  targetWorkspaceName: string;
  deleted: boolean;
  labels: SettingsGeneralScreenLabels;
  onDeleteWorkspace: (workspaceName: string) => void;
}

const GeneralDangerInputRow = ({
  targetName,
  confirmInput,
  deleted,
  disabled,
  labels,
  onChangeInput,
  onDelete,
}: {
  targetName: string;
  confirmInput: string;
  deleted: boolean;
  disabled: boolean;
  labels: SettingsGeneralScreenLabels;
  onChangeInput: (value: string) => void;
  onDelete: () => void;
}) => {
  const inputId = useId();
  return (
    <div className="flex flex-col gap-2 @[560px]:flex-row @[560px]:items-end">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <label htmlFor={inputId} className="text-xs font-medium text-foreground">
          {labels.deleteConfirmInputLabel}
        </label>
        <input
          id={inputId}
          type="text"
          value={confirmInput}
          disabled={deleted}
          placeholder={labels.deleteConfirmPlaceholder(targetName)}
          onChange={(event) => onChangeInput(event.target.value)}
          className={settingsGeneralInputClass}
        />
      </div>
      <button
        type="button"
        disabled={disabled}
        data-slot="settings-general-delete-workspace"
        onClick={onDelete}
        className={settingsGeneralDangerSolidBtnClass}
      >
        <Trash2 className="size-3.5" aria-hidden="true" />
        {labels.deleteWorkspaceAction}
      </button>
    </div>
  );
};

const GeneralDangerConfirmBox = ({
  targetName,
  confirmInput,
  deleted,
  labels,
  onChangeInput,
  onDelete,
}: {
  targetName: string;
  confirmInput: string;
  deleted: boolean;
  labels: SettingsGeneralScreenLabels;
  onChangeInput: (value: string) => void;
  onDelete: () => void;
}) => {
  const disabled = deleted || targetName.length === 0 || confirmInput.trim() !== targetName;

  return (
    <div className="flex flex-col gap-3 px-4 py-4">
      <div className="flex flex-col gap-0.5">
        <span className="text-xs font-semibold text-foreground">{labels.deleteWorkspaceTitle}</span>
        <p className="m-0 text-xs text-muted-foreground">{labels.deleteConfirmHint(targetName)}</p>
      </div>
      <GeneralDangerInputRow
        targetName={targetName}
        confirmInput={confirmInput}
        deleted={deleted}
        disabled={disabled}
        labels={labels}
        onChangeInput={onChangeInput}
        onDelete={onDelete}
      />
      {deleted && (
        <span className="text-xs font-medium text-destructive">{labels.deletedWorkspaceHint}</span>
      )}
    </div>
  );
};

const SettingsGeneralDangerSection = ({
  dangerZone,
  targetWorkspaceName,
  deleted,
  labels,
  onDeleteWorkspace,
}: SettingsGeneralDangerSectionProps) => {
  const [confirmInput, setConfirmInput] = useState("");
  const targetName = (dangerZone?.confirmTargetName ?? targetWorkspaceName).trim();
  if (!dangerZone && !targetName) return null;
  const consequences = dangerZone?.consequences ?? [];

  return (
    <section data-slot="settings-general-danger-section" className="flex min-w-0 flex-col gap-2.5">
      <div className="flex flex-col gap-0.5">
        <h2 className="m-0 text-sm font-semibold text-destructive">{labels.dangerSectionTitle}</h2>
        <p className="m-0 text-xs text-muted-foreground">
          {dangerZone?.description ?? labels.dangerSectionDescription}
        </p>
      </div>
      <div className={cn(settingsGeneralDangerCardClass, "divide-y divide-border/50")}>
        {consequences.length > 0 && (
          <div className="px-4 py-3.5">
            <ul className="m-0 flex list-none flex-col gap-1.5 rounded-[10px] bg-secondary/45 px-3.5 py-3 text-xs text-muted-foreground">
              {consequences.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <AlertTriangle
                    className="mt-0.5 size-3.5 shrink-0 text-destructive"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <GeneralDangerConfirmBox
          targetName={targetName}
          confirmInput={confirmInput}
          deleted={deleted}
          labels={labels}
          onChangeInput={setConfirmInput}
          onDelete={() => onDeleteWorkspace(targetName)}
        />
      </div>
    </section>
  );
};
const useSettingsGeneralState = <TSource,>(props: SettingsGeneralScreenProps<TSource>) => {
  const adapted = useAdaptedData<SettingsGeneralScreenData, TSource>(props);
  const model = useMemo<SettingsGeneralScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo<SettingsGeneralScreenLabels>(
    () => ({ ...DEFAULT_SETTINGS_GENERAL_LABELS, ...props.labels }),
    [props.labels],
  );
  const sections = useMemo(() => model.settingsSections ?? [], [model.settingsSections]);
  const [activeSection, setActiveSection] = useSettingsGeneralControlledState(
    props.activeSettingsSection,
    props.defaultActiveSettingsSection ?? model.activeSettingsSection ?? sections[0]?.id ?? "",
    props.onSelectSettingsSection,
  );
  const [savedWorkspaceName, setSavedWorkspaceName] = useState<string | undefined>();
  const [deleted, setDeleted] = useState(false);

  const handleSaveWorkspace = (payload: SettingsGeneralWorkspacePayload) => {
    setSavedWorkspaceName(payload.name);
    props.onSaveWorkspace?.(payload);
  };
  const handleSaveContext = (payload: SettingsGeneralContextPayload) => {
    props.onSaveContext?.(payload);
  };
  const handleDeleteWorkspace = (workspaceName: string) => {
    setDeleted(true);
    props.onDeleteWorkspace?.(workspaceName);
  };

  return {
    model,
    labels,
    sections,
    activeSection,
    setActiveSection,
    targetWorkspaceName: savedWorkspaceName ?? model.workspace?.name ?? "",
    deleted,
    handleSaveWorkspace,
    handleSaveContext,
    handleDeleteWorkspace,
    resolvedStatus: resolveDataStatus(props.status, isSettingsGeneralDataEmpty(adapted)),
  };
};

const SettingsGeneralSectionsStack = ({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useSettingsGeneralState>;
  formatValue?: (value: number) => string;
}) => (
  <>
    <SettingsGeneralWorkspaceSection
      workspace={state.model.workspace}
      labels={state.labels}
      onSaveWorkspace={state.handleSaveWorkspace}
    />
    <SettingsGeneralContextSection
      assistantContext={state.model.assistantContext}
      labels={state.labels}
      formatValue={formatValue}
      onSaveContext={state.handleSaveContext}
    />
    <SettingsGeneralDangerSection
      dangerZone={state.model.dangerZone}
      targetWorkspaceName={state.targetWorkspaceName}
      deleted={state.deleted}
      labels={state.labels}
      onDeleteWorkspace={state.handleDeleteWorkspace}
    />
  </>
);

const SettingsGeneralContent = ({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useSettingsGeneralState>;
  formatValue?: (value: number) => string;
}) => (
  <div
    className={cn(
      "grid min-h-0 flex-1 grid-cols-1",
      state.sections.length > 0 && "@[760px]:grid-cols-[220px_minmax(0,1fr)]",
    )}
  >
    <SettingsGeneralSidebar
      heading={state.model.settingsNavTitle}
      sections={state.sections}
      activeSectionId={state.activeSection}
      labels={state.labels}
      onSelectSection={state.setActiveSection}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={settingsGeneralScrollClass}
    >
      <div className="mx-auto flex w-full max-w-[760px] flex-col gap-7 px-6 py-8">
        <SettingsGeneralHeader
          title={state.model.title}
          subtitle={state.model.subtitle}
          labels={state.labels}
        />
        <SettingsGeneralSectionsStack state={state} formatValue={formatValue} />
      </div>
    </div>
  </div>
);

export const SettingsGeneralScreen = <TSource = SettingsGeneralScreenData,>(
  props: SettingsGeneralScreenProps<TSource>,
) => {
  const state = useSettingsGeneralState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripSettingsGeneralProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="settings-general-screen"
      className={cn(settingsGeneralRootVariants({ inShell }), !inShell && props.className)}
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
        <SettingsGeneralContent state={state} formatValue={props.formatValue} />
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
