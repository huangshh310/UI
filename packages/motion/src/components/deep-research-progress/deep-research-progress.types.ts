import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

/** 来源阅读状态 */
export type ResearchSourceStatus = "queued" | "reading" | "read" | "skipped";

/** 报告章节撰写状态 */
export type ResearchSectionStatus = "queued" | "writing" | "done";

/** 研究任务运行阶段 */
export type DeepResearchPhase = "running" | "done" | "stopped";

/** 执行研究的智能体信息 */
export interface ResearchAgent {
  id: string;
  name: string;
  icon?: ReactNode;
  model?: string;
  logo?: ReactNode;
}

/** 参与研究的单条信息来源 */
export interface ResearchSource {
  id: string;
  title: string;
  domain: string;
  logo?: ReactNode;
  full?: boolean;
  color?: string;
  status: ResearchSourceStatus;
  quote?: string;
  mark?: string;
  sections?: readonly string[];
}

/** 报告中的单个章节 */
export interface ResearchSection {
  id: string;
  title: string;
  status: ResearchSectionStatus;
  summary?: string;
  words?: number;
  cites?: readonly string[];
  deeper?: boolean;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface DeepResearchProgressData {
  question: string;
  sources: readonly ResearchSource[];
  sections: readonly ResearchSection[];
  agent?: ResearchAgent;
  elapsed?: number;
  phase?: DeepResearchPhase;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface DeepResearchProgressLabels extends DataStateLabels {
  defaultAgentName: string;
  ready: string;
  stopped: string;
  stop: string;
  sourcesHeading: string;
  reportHeading: string;
  reading: string;
  noSources: string;
  sourcesMetric: string;
  citationsMetric: string;
  wordsMetric: string;
  openReport: string;
  sectionsUnit: string;
  deeperBadge: string;
  digDeeperTitle: string;
  digDeeper: (title: string) => string;
  wordsCount: (formatted: string) => string;
  writingFallback: string;
  waitingFallback: string;
  citedIn: string;
  citationsCount: (count: number) => string;
  regionLabel: (question: string) => string;
  sourceStatus: Record<ResearchSourceStatus, string>;
  readingAnnouncement: (title: string) => string;
  writingAnnouncement: (title: string) => string;
  reportReady: string;
  researchStopped: string;
}

export interface DeepResearchProgressBaseProps
  extends Omit<ComponentProps<"section">, "children" | "title">, DataStatusProps {
  /** 覆盖顶部标题内容；非成功态下保持可见 */
  title?: ReactNode;
  /** 框架级研究者信息；非成功态下保持可见 */
  agent?: ResearchAgent;
  /** 研究任务运行阶段；省略时使用 data.phase，默认为 "running" */
  phase?: DeepResearchPhase;
  /** 已运行秒数；省略时使用 data.elapsed，默认为 0 */
  elapsed?: number;
  /** 来源列表最少展示的行数 */
  rows?: number;
  /** 受控的当前聚焦来源 ID；null 表示未选中 */
  activeSourceId?: string | null;
  /** 非受控的初始聚焦来源 ID */
  defaultActiveSourceId?: string | null;
  /** 聚焦来源变化时触发 */
  onActiveSourceIdChange?: (sourceId: string | null) => void;
  /** 点击或选中来源条目时回调原始来源数据 */
  onSourceSelect?: (source: ResearchSource) => void;
  /** 运行中提供时渲染停止按钮 */
  onStop?: () => void;
  /** 运行中提供时为未完成章节渲染深入研究按钮 */
  onDeeper?: (sectionId: string) => void;
  /** 完成后提供时渲染打开报告按钮 */
  onOpen?: () => void;
  /** 覆盖字数与统计数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖耗时格式化（参数为秒数） */
  formatDuration?: (seconds: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<DeepResearchProgressLabels>;
}

export type DeepResearchProgressProps<TSource = DeepResearchProgressData> =
  DeepResearchProgressBaseProps & DataSourceProps<DeepResearchProgressData, TSource>;
