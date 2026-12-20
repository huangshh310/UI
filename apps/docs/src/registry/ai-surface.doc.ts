/**
 * AiSurface 的完整文档数据：多场景实时交互示例、API 契约表格与可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const AI_SURFACE_DOC: ComponentDoc = {
  slug: "ai-surface",
  name: "AI Surface",
  description:
    "面向智能体的受限语义视图协议与优先级 Schema 渲染容器，内置流式增量 Patch、表单双向校验、只读与错误态、人机协同决议闭环与零 DOM 纯文本优雅降级。",
  category: "ai",
  registryName: "ai-surface",
  usage: `import { AiSurface } from "@/components/ui/ai-surface";

export function Example() {
  return (
    <AiSurface
      schema={{
        required: ["service"],
        properties: {
          service: { type: "string", title: "目标服务", minLength: 3 },
        },
      }}
      defaultData={{ service: "edge-gw" }}
      onResolve={(answer) => console.log(answer)}
    />
  );
}`,
  createdAt: "2026-11-24",
  specimens: [
    {
      slug: "streaming-patch",
      name: "流式增量视图与多区看板",
      description:
        "通过 applySurfacePatch 按派生路径局部更新进度、状态与表格行，流式生成期间自动保持界面结构稳定。",
      file: "ai-surface/basic.tsx",
    },
    {
      slug: "schema-ask",
      name: "JSON Schema 自动表单与协同决议",
      description:
        "分离数据契约与视图描述，支持声明式显隐联动规则（SurfaceRule）、流式提交防误触门控与结构化 SurfaceAnswer 回传。",
      file: "ai-surface/schema-ask.tsx",
      directory: false,
    },
    {
      slug: "custom-rank",
      name: "rankWith 优先级接管与自定义扩展",
      description:
        "使用 rankWith 与组合谓词注册高优业务控件或 x-* 扩展节点，未注册扩展节点时自动落入零崩溃安全兜底块。",
      file: "ai-surface/custom-rank.tsx",
      directory: false,
    },
    {
      slug: "text-fallback",
      name: "纯文本降级对照与模型提示词契约",
      description:
        "通过 renderSurfaceText 实时导出无损纯文本摘要用于日志归档或多轮上下文回填，并提供可直接复制给大模型的协议提示词规范。",
      file: "ai-surface/text-fallback.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "uischema",
      type: "SurfaceView",
      defaultValue: "由 schema 自动推导",
      description: "顶层语义视图描述（支持 main、dock 与 layer 三个标准区域）。",
    },
    {
      name: "schema",
      type: "SurfaceDataSchema",
      defaultValue: "—",
      description: "JSON Schema 子集数据契约，驱动默认值推导、控件选型与提交前同步校验。",
    },
    {
      name: "data",
      type: "Record<string, unknown>",
      defaultValue: "—",
      description: "受控表单状态数据。",
    },
    {
      name: "defaultData",
      type: "Record<string, unknown>",
      defaultValue: "按 schema.default 推导",
      description: "非受控表单初始状态数据。",
    },
    {
      name: "errors",
      type: "Record<string, string>",
      defaultValue: "—",
      description: "外部注入的字段级校验错误映射。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "顶层表单级错误提示，渲染 role='alert' 并设置根节点 aria-invalid。",
    },
    {
      name: "renderers",
      type: "SurfaceRendererEntry[]",
      defaultValue: "defaultSurfaceRenderers",
      description:
        "追加的自定义渲染器条目，按 tester 返回的 rank 分值动态优选（同分后注册者胜出）。",
    },
    {
      name: "streaming",
      type: "boolean",
      defaultValue: "false",
      description: "流式构建保护开关，锁定 submit 主提交按钮防止半成品误提交。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "全局禁用态，禁止内部控件与动作交互。",
    },
    {
      name: "readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "全局只读模式，阻止内部表单控件修改字段值。",
    },
    {
      name: "required",
      type: "boolean",
      defaultValue: "false",
      description: "标记表单容器整体的 aria-required 状态。",
    },
    {
      name: "labels",
      type: "Partial<AiSurfaceLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖提交/取消按钮、空表格、选择器占位、状态徽章与校验错误文案。",
    },
    {
      name: "onDataChange",
      type: "(data: Record<string, unknown>, changedField: string) => void",
      defaultValue: "—",
      description: "表单字段值变更时触发，返回最新数据对象与变更字段名。",
    },
    {
      name: "onAction",
      type: "(event: SurfaceActionEvent) => void",
      defaultValue: "—",
      description: "非终结型交互事件回调（普通按钮点击、表格行点击、空状态重试等）。",
    },
    {
      name: "onResolve",
      type: "(answer: SurfaceAnswer) => void",
      defaultValue: "—",
      description:
        "人机协同终结决议回调（回传 submitted 校验后数据、cancelled 取消原因或 Escape 关闭）。",
    },
  ],
  accessibility: [
    "所有表单控件均通过稳定标签与 htmlFor/aria-label 关联，校验失败与顶层错误消息均声明 role='alert' 与 aria-invalid。",
    "当视图包含 layer 浮层区域时自动挂载键盘 Escape 监听，触发 cancelled 决议关闭。",
    "流式生成期间（streaming=true）主提交按钮自动进入 aria-busy 加载禁用态，已挂载输入框保持键盘焦点不丢失。",
  ],
};
