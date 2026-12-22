/**
 * 屏幕模板文档构造器：统一生成符合 Component Contract Spec v1.0 的模板文档结构。
 */
import type { ApiProp, ComponentDoc } from "./registry.types";

export interface ScreenDocInput {
  slug: string;
  name: string;
  exportName: string;
  dataType: string;
  description: string;
  extraApi?: readonly ApiProp[];
  accessibility?: readonly string[];
}

const COMMON_SCREEN_API: ApiProp[] = [
  {
    name: "data",
    type: "TData | TSource",
    defaultValue: "—",
    description: "模板业务数据模型或待适配原始数据；缺失时进入空态。",
  },
  {
    name: "adapter",
    type: "(source: TSource) => TData",
    defaultValue: "—",
    description: "将业务原始接口数据转换为模板数据模型。",
  },
  {
    name: "status",
    type: '"loading" | "empty" | "error" | "success"',
    defaultValue: "按 data 推导",
    description: "数据区域状态，非成功态时保持框架标题与控制区可见。",
  },
  { name: "error", type: "ReactNode", defaultValue: "—", description: "错误态展示的错误信息。" },
  { name: "onRetry", type: "() => void", defaultValue: "—", description: "错误态重试按钮回调。" },
  {
    name: "loadingState",
    type: "ReactNode",
    defaultValue: "骨架",
    description: "替换默认加载态。",
  },
  { name: "emptyState", type: "ReactNode", defaultValue: "空态", description: "替换默认空态。" },
  {
    name: "errorState",
    type: "ReactNode",
    defaultValue: "错误态",
    description: "替换默认错误态。",
  },
  {
    name: "labels",
    type: "Partial<Labels>",
    defaultValue: "中文默认文案",
    description: "覆盖组件内部文案与无障碍标签。",
  },
  {
    name: "formatValue",
    type: "(value: number) => string",
    defaultValue: "Intl.NumberFormat",
    description: "自定义数值格式化函数。",
  },
  {
    name: "shell",
    type: "AppShellFrameVariant | false",
    defaultValue: "false",
    description: "可选套用 inset / flat / floating / island 应用外壳。",
  },
  {
    name: "shellData",
    type: "AppShellData",
    defaultValue: "—",
    description: "当启用 shell 时透传给应用外壳的数据模型。",
  },
];

const DEFAULT_SCREEN_A11Y = [
  "通过 DataState 统一播报加载态（aria-busy）与错误态（role=alert），双主题文本与边界对比度符合 WCAG AA。",
  "所有滚动容器支持键盘聚焦（tabIndex={0}）与焦点环，多实例导航与地标通过 useId() 保持唯一名称。",
];

const buildScreenUsage = ({ slug, exportName, dataType }: ScreenDocInput): string =>
  `import { ${exportName}, type ${dataType} } from "@/components/ui/${slug}";

export function ScreenPage<TRaw>({
  raw,
  adapt,
  isLoading,
  error,
  refetch,
}: {
  raw?: TRaw;
  adapt: (source: TRaw) => ${dataType};
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <${exportName}
      shell="inset"
      data={raw}
      adapter={adapt}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
    />
  );
}`;

export const createScreenDoc = (input: ScreenDocInput): ComponentDoc => ({
  slug: input.slug,
  name: input.name,
  description: input.description,
  category: "blocks",
  kind: "template",
  registryName: input.slug,
  createdAt: "2026-12-22",
  usage: buildScreenUsage(input),
  specimens: [
    {
      slug: "basic",
      name: `${input.name} 交互演示`,
      description: input.description,
      file: `${input.slug}/basic.tsx`,
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空态与错误重试",
      description: "通过 status 切换加载骨架、空态与带重试回调的错误态。",
      file: `${input.slug}/states.tsx`,
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 适配自有业务数据结构",
      description: `通过 adapter 将原始接口对象转换为标准 ${input.dataType}。`,
      file: `${input.slug}/adapter.tsx`,
      directory: false,
    },
  ],
  api: [...COMMON_SCREEN_API, ...(input.extraApi ?? [])],
  accessibility: [...(input.accessibility ?? DEFAULT_SCREEN_A11Y)],
});
