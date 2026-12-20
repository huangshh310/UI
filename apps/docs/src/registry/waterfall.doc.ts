/**
 * Waterfall 的文档数据：智能体多步调用耗时火焰图与树表无障碍说明。
 */
import type { ComponentDoc } from "./registry.types";

export const WATERFALL_DOC: ComponentDoc = {
  slug: "waterfall",
  name: "Waterfall",
  description:
    "智能体多步调用耗时火焰图与嵌套追踪瀑布流。步骤数据由使用者提供并可经 adapter 从自有调用记录转换，支持树表键盘导航、里程碑竖线标记、时间轴窗口缩放、受控选中与展开、加载 / 空 / 错误状态与文案覆盖。",
  category: "ai",
  registryName: "waterfall",
  usage: `import { useState } from "react";
import { Waterfall, type WaterfallItem } from "@/components/ui/waterfall";

// APM 接口返回的原始调用记录：扁平列表，parent 表达嵌套
interface CallRecord {
  id: string;
  parent: string | null;
  name: string;
  offsetMs: number;
  latencyMs: number;
  failed: boolean;
}

const toItems = (records: CallRecord[]): WaterfallItem[] => {
  const toItem = (record: CallRecord): WaterfallItem => ({
    value: record.id,
    label: record.name,
    start: record.offsetMs,
    duration: record.latencyMs,
    tone: record.failed ? "destructive" : "default",
    children: records.filter((child) => child.parent === record.id).map(toItem),
  });
  return records.filter((record) => record.parent === null).map(toItem);
};

export function CallTrace({ records, isLoading, error, refetch, onInspect }: {
  records?: CallRecord[];
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  onInspect: (item?: WaterfallItem) => void;
}) {
  const [expanded, setExpanded] = useState<string[]>([]);
  return (
    <Waterfall
      title="调用追踪"
      showControls
      data={records}
      adapter={toItems}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      expanded={expanded}
      onExpandedChange={setExpanded}
      onValueChange={(_, item) => onInspect(item)}
    />
  );
}`,
  createdAt: "2026-11-24",
  specimens: [
    {
      slug: "basic",
      name: "多步调用耗时火焰图",
      description:
        "在同一时间轴展示智能体主循环、并发子工具与首帧 TTFT 里程碑，支持一键展开折叠与选中联动。",
      file: "waterfall/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动数据区域的加载骨架、空态与带重试的错误态；标题与展开控制栏在各状态下保持可见，非成功态下控制按钮禁用。",
      file: "waterfall/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入 APM 调用记录",
      description:
        "data 直接传入扁平的 APM 调用记录（微秒与 HTTP 状态码），adapter 还原为步骤树并映射色调；同时演示 labels 与 formatDuration 覆盖。",
      file: "waterfall/adapter.tsx",
      directory: false,
    },
    {
      slug: "zoom-window",
      name: "时间窗口局部缩放",
      description: "通过 range 聚焦任意毫秒区间，实时重算刻度尺与火焰条占比以排查长尾瓶颈。",
      file: "waterfall/zoom-window.tsx",
      directory: false,
    },
    {
      slug: "voice-latency",
      name: "语音助手端到端延迟追踪",
      description: "直观拆分语音转写、并行工具调用与首包语音合成耗时，并标注首音播放里程碑。",
      file: "waterfall/voice-latency.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "WaterfallItem[] | TSource",
      defaultValue: "—",
      description: "支持任意深度 children 嵌套的调用步骤；缺省或为空数组时进入空态",
    },
    {
      name: "adapter",
      type: "(source: TSource) => WaterfallItem[]",
      defaultValue: "—",
      description: "把自有调用记录转换为步骤列表；提供时 data 可以是任意结构",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有步骤为 success，无步骤为 empty",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮",
    },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态卡片",
      description: "替换默认空态",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态",
    },
    {
      name: "labels",
      type: "Partial<WaterfallLabels>",
      defaultValue: "中文默认文案",
      description:
        "覆盖组件内部文案：工具栏标题、树表名称、全部展开 / 全部折叠、步骤 / 指标 / 时间轴列名、指标占位与状态文案",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: "—",
      description: "顶部面板标题；为字符串时同时作为树表的无障碍名称",
    },
    {
      name: "ariaLabel",
      type: "string",
      defaultValue: "title 或 labels.region",
      description: "树表的无障碍名称",
    },
    {
      name: "showControls",
      type: "boolean",
      defaultValue: "false",
      description: "是否显示顶部全部展开与全部折叠按钮，非成功态下禁用",
    },
    {
      name: "milestones",
      type: "WaterfallMilestone[]",
      defaultValue: "—",
      description: "贯穿表头时间轴的关键时刻标记（如 TTFT）",
    },
    {
      name: "range",
      type: "[number, number]",
      defaultValue: "自动推导首尾",
      description: "可视时间窗口起止毫秒区间",
    },
    {
      name: "maxTicks",
      type: "number",
      defaultValue: "4",
      description: "时间轴最大刻度数",
    },
    {
      name: "value",
      type: "string | null",
      defaultValue: "—",
      description: "受控选中步骤 value",
    },
    {
      name: "defaultValue",
      type: "string | null",
      defaultValue: "—",
      description: "非受控初始选中步骤 value",
    },
    {
      name: "expanded",
      type: "string[]",
      defaultValue: "—",
      description: "受控展开步骤 value 列表",
    },
    {
      name: "defaultExpanded",
      type: "string[]",
      defaultValue: "[]",
      description: "非受控初始展开步骤 value 列表",
    },
    {
      name: "formatDuration",
      type: "(ms: number) => string",
      defaultValue: "ms / 两位小数秒",
      description: "耗时文案格式化函数",
    },
    {
      name: "onValueChange",
      type: "(value: string | null, item?: WaterfallItem) => void",
      defaultValue: "—",
      description: "选中步骤变化时回调 value 与原始步骤数据",
    },
    {
      name: "onExpandedChange",
      type: "(expanded: string[]) => void",
      defaultValue: "—",
      description: "展开步骤变化时回调，含全部展开 / 全部折叠",
    },
  ],
  accessibility: [
    "完整遵循 WAI-ARIA treegrid 规范：单一 Tab 停靠点，方向键在步骤行与单元格间移动，左右键展开或折叠子步骤。",
    "每个火焰条单元格内置起始时刻与持续耗时的无障碍标签，刻度尺对屏幕阅读器自动隐藏以避免重复播报。",
    "加载态标记 aria-busy 并提供读屏文案，错误态以 role=alert 播报；非成功态下展开控制按钮禁用。",
  ],
};
