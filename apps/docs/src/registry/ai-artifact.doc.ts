import type { ComponentDoc } from "./registry.types";

export const AI_ARTIFACT_DOC: ComponentDoc = {
  slug: "ai-artifact",
  name: "AI Artifact",
  description:
    "AI 生成代码与交互预览产物画布。源码由使用者提供并可经 adapter 从产物接口转换，内置微点阵预览画布、轻量语法高亮源码舞台、受控的版本与页签切换、一键复制、下载回调与加载 / 空 / 错误状态。",
  category: "ai",
  registryName: "ai-artifact",
  createdAt: "2026-11-22",
  usage: `import { AiArtifact, type AiArtifactData } from "@/components/ui/ai-artifact";

// 业务接口返回的产物记录，字段命名由你的后端决定
interface FileResponse {
  path: string;
  contents: string;
  mime: string;
}

const toArtifact = (res: FileResponse): AiArtifactData => ({
  code: res.contents,
  language: res.mime.replace("text/", ""),
});

export function ArtifactPanel({ file, isLoading, error, regenerate, version, setVersion }: {
  file?: FileResponse;
  isLoading: boolean;
  error?: string;
  regenerate: () => void;
  version: string;
  setVersion: (version: string) => void;
}) {
  return (
    <AiArtifact
      title="ReleaseCard.tsx"
      data={file}
      adapter={toArtifact}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={regenerate}
      versions={["v1", "v2"]}
      version={version}
      onVersionChange={setVersion}
      onDownload={(code) => saveFile("ReleaseCard.tsx", code)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "多版本交互组件预览与语法高亮源码切换",
      description:
        "顶栏集成版本分段切换器（v1/v2/v3 同步驱动预览与代码演进）、预览/源码切换、一键复制与下载操作。",
      file: "ai-artifact/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动画布区域的加载骨架、空态与带重试的错误态；标题栏在各状态下保持可见。",
      file: "ai-artifact/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入产物接口与受控页签",
      description:
        "data 直接传入后端产物记录，adapter 转换为 AiArtifactData；tab 受控，并以 labels 覆盖工具栏文案。",
      file: "ai-artifact/adapter.tsx",
      directory: false,
    },
    {
      slug: "code-first",
      name: "默认源码模式曜石语法高亮舞台",
      description:
        '通过 defaultTab="code" 与 previewSurface="obsidian" 默认聚焦带行号与语法着色的曜石源码视图。',
      file: "ai-artifact/code-first.tsx",
      directory: false,
    },
    {
      slug: "split",
      name: "预览与源码双栏对照（split）",
      description: "通过 variant='split' 在宽屏同台对照实时组件预览与生成源码。",
      file: "ai-artifact/split.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AiArtifactData | TSource",
      defaultValue: "—",
      description: "产物数据：code 源码与可选 language；缺省或源码为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AiArtifactData",
      defaultValue: "—",
      description: "把自有接口数据转换为 AiArtifactData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有源码为 success，否则为 empty。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息。",
    },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态卡片",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "labels",
      type: "Partial<AiArtifactLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部文案（预览、源码、复制、下载、行数与状态文案等）。",
    },
    {
      name: "title",
      type: "string",
      defaultValue: "必填",
      description: "产物文件名或标题。",
    },
    {
      name: "variant",
      type: '"card" | "split" | "compact"',
      defaultValue: '"card"',
      description: "页签切换、分栏对照或紧凑布局。",
    },
    {
      name: "previewSurface",
      type: '"plain" | "grid" | "obsidian"',
      defaultValue: '"grid"',
      description: "预览画布底纹（纯净、微点阵网格或曜石暗色）。",
    },
    {
      name: "versions",
      type: "string[]",
      defaultValue: "—",
      description: "版本列表；多于 1 项时渲染版本切换胶囊，只有 1 项时显示为徽章。",
    },
    {
      name: "version",
      type: "string",
      defaultValue: "—",
      description: "受控的当前版本。",
    },
    {
      name: "defaultVersion",
      type: "string",
      defaultValue: "versions 最后一项",
      description: "非受控的初始版本。",
    },
    {
      name: "tab",
      type: '"preview" | "code"',
      defaultValue: "—",
      description: "受控的当前页签。",
    },
    {
      name: "defaultTab",
      type: '"preview" | "code"',
      defaultValue: '"preview"',
      description: "非受控的初始页签。",
    },
    {
      name: "showLineNumbers",
      type: "boolean",
      defaultValue: "true",
      description: "是否在源码视图显示行号。",
    },
    {
      name: "preview",
      type: "ReactNode",
      defaultValue: "—",
      description: "实时渲染预览内容。",
    },
    {
      name: "onVersionChange",
      type: "(version: string) => void",
      defaultValue: "—",
      description: "切换版本时触发；使用者据此替换 data。",
    },
    {
      name: "onTabChange",
      type: "(tab: AiArtifactTab) => void",
      defaultValue: "—",
      description: "切换预览/源码页签时触发。",
    },
    {
      name: "onCopy",
      type: "(code: string) => void",
      defaultValue: "—",
      description: "复制源码时触发（组件内部同时写入剪贴板）。",
    },
    {
      name: "onDownload",
      type: "(code: string) => void",
      defaultValue: "—",
      description: "下载源码回调；提供时工具栏显示下载按钮。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "视图切换按钮均声明 aria-pressed，版本切换组带 role=group 与可覆盖的名称，复制与下载按钮提供明确 aria-label 与状态反馈。",
    "加载态标记 aria-busy，错误态以 role=alert 播报；横向滚动的源码区可键盘聚焦。",
  ],
};
