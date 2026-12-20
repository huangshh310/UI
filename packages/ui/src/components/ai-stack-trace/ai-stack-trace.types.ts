/**
 * AiStackTrace 的公开类型定义：错误堆栈数据模型、文案、状态与回调载荷。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type AiStackTraceVariant = "card" | "seamless";

export interface AiStackCommand {
  /** 执行的命令文本 */
  command: string;
  /** 退出码（非 0 显示错误态徽章） */
  exitCode?: number;
  /** 执行耗时（如 1.8s） */
  duration?: string;
}

export interface AiStackCodeLine {
  lineNumber: number;
  content: string;
  highlight?: boolean;
}

export interface AiStackCodeSnippet {
  file: string;
  lines: readonly AiStackCodeLine[];
}

export interface AiStackFrame {
  id: string;
  /** 函数名（可选，如 async getUsers） */
  fn?: string;
  /** 文件与行列位置（如 lib/users.ts:10:26） */
  location: string;
  /** 是否属于框架/运行时内部帧（默认折叠归组） */
  framework?: boolean;
  /** 框架名分组标识（如 next） */
  frameworkLabel?: string;
  /** 内嵌源码上下文预览 */
  snippet?: AiStackCodeSnippet;
}

export interface AiStackCause {
  name: string;
  code?: string;
  message: string;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有日志/监控结构转换 */
export interface AiStackTraceData {
  /** 可选顶部命令执行摘要行 */
  command?: AiStackCommand | null;
  /** 错误类型名（如 TypeError） */
  errorName: string;
  /** 错误消息（如 fetch failed） */
  errorMessage: string;
  /** 调用栈帧列表 */
  frames: readonly AiStackFrame[];
  /** 折叠框架帧总数提示（默认按 framework 帧数计算） */
  frameworkFrameCount?: number;
  /** 框架分组标签（默认取首个框架帧的 frameworkLabel 或 labels.frameworkDefault） */
  frameworkGroupLabel?: string;
  /** 底层根因链（Caused by） */
  cause?: AiStackCause | null;
}

/** 点击“请求修复”时的事件载荷 */
export interface AiStackTraceFixPayload {
  name: string;
  message: string;
}

/** 复制代码片段时的事件载荷 */
export interface AiStackTraceSnippetCopyPayload {
  file: string;
  code: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AiStackTraceLabels extends DataStateLabels {
  /** 面板标题（当未传 title 时在非成功态或无障碍标签使用） */
  title: string;
  /** 命令执行前缀 */
  commandPrefix: string;
  /** 命令退出码展示模板 */
  exitCode: (code: string) => string;
  /** 错误头部的状态徽章 */
  failedBadge: string;
  /** 折叠堆栈按钮无障碍标签 */
  collapseTrace: string;
  /** 展开堆栈按钮无障碍标签 */
  expandTrace: string;
  /** 请求修复按钮文案 */
  askFix: string;
  /** 复制堆栈按钮无障碍标签 */
  copyTrace: string;
  /** 复制代码片段按钮无障碍标签 */
  copySnippet: (file: string) => string;
  /** 折叠框架帧按钮文案 */
  frameworkFrames: (count: string) => string;
  /** 框架分组缺失时的默认标签 */
  frameworkDefault: string;
  /** 根因链标题前缀 */
  causedBy: string;
}

export interface AiStackTraceBaseProps
  extends Omit<ComponentProps<"div">, "children" | "onCopy" | "title">, DataStatusProps {
  /** 可选面板标题；在加载、空与错误态保持可见 */
  title?: ReactNode;
  /** 受控的堆栈卡片展开状态 */
  open?: boolean;
  /** 非受控的初始展开状态，默认 true */
  defaultOpen?: boolean;
  /** 堆栈卡片展开状态变化时触发 */
  onOpenChange?: (open: boolean) => void;
  /** 受控的框架帧分组展开状态 */
  frameworkFramesOpen?: boolean;
  /** 非受控的框架帧分组初始展开状态，默认 false */
  defaultFrameworkFramesOpen?: boolean;
  /** 框架帧分组展开状态变化时触发 */
  onFrameworkFramesOpenChange?: (open: boolean) => void;
  /** 容器风格：card 或 seamless */
  variant?: AiStackTraceVariant;
  /** 覆盖行号、退出码、帧数等数字的格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<AiStackTraceLabels>;
  /** 点击“请求修复”回调；未提供时不渲染该按钮 */
  onAskFix?: (payload: AiStackTraceFixPayload) => void;
  /** 点击复制堆栈回调 */
  onCopy?: (rawTrace: string) => void;
  /** 点击复制源码片段回调 */
  onCopySnippet?: (payload: AiStackTraceSnippetCopyPayload) => void;
}

export type AiStackTraceProps<TSource = AiStackTraceData> = AiStackTraceBaseProps &
  DataSourceProps<AiStackTraceData, TSource>;
