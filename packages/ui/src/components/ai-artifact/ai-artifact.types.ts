/**
 * AiArtifact 的类型定义：产物数据模型、页签、版本、文案与 Props。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type AiArtifactTab = "preview" | "code";
export type AiArtifactVariant = "card" | "split" | "compact";
export type AiArtifactPreviewSurface = "plain" | "grid" | "obsidian";

/** 组件数据模型：生成产物的源码，可经 adapter 从自有接口数据转换 */
export interface AiArtifactData {
  /** 完整源码文本 */
  code: string;
  /** 代码语言标识，默认 "tsx" */
  language?: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AiArtifactLabels extends DataStateLabels {
  preview: string;
  code: string;
  copy: string;
  copied: string;
  copyCode: string;
  copiedCode: string;
  download: string;
  downloadCode: string;
  versionGroup: string;
  lineCount: (count: number) => string;
}

export interface AiArtifactBaseProps
  extends Omit<ComponentProps<"div">, "title" | "children" | "onCopy">, DataStatusProps {
  /** 产物标题 */
  title: string;
  /** 容器布局形态：页签切换（card）、分栏对照（split）或紧凑卡片（compact） */
  variant?: AiArtifactVariant;
  /** 预览画布底纹：纯净底面（plain）、微点阵网格（grid）或暗色曜石（obsidian） */
  previewSurface?: AiArtifactPreviewSurface;
  /** 可选版本列表；多于 1 项时渲染版本切换胶囊，否则以徽章展示当前版本 */
  versions?: string[];
  /** 受控的当前版本 */
  version?: string;
  /** 非受控的初始版本，默认 versions 最后一项 */
  defaultVersion?: string;
  /** 切换版本回调 */
  onVersionChange?: (version: string) => void;
  /** 是否在源码视图显示行号 */
  showLineNumbers?: boolean;
  /** 实时渲染的预览内容 */
  preview?: ReactNode;
  /** 受控的当前页签 */
  tab?: AiArtifactTab;
  /** 非受控的初始页签 */
  defaultTab?: AiArtifactTab;
  /** 切换页签回调 */
  onTabChange?: (tab: AiArtifactTab) => void;
  /** 复制源码回调（组件内部同时写入剪贴板） */
  onCopy?: (code: string) => void;
  /** 下载源码回调；提供时工具栏显示下载按钮 */
  onDownload?: (code: string) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<AiArtifactLabels>;
}

export type AiArtifactProps<TSource = AiArtifactData> = AiArtifactBaseProps &
  DataSourceProps<AiArtifactData, TSource>;
