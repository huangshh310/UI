/**
 * AiSurfaceAgent 的完整文档数据：智能体领域语义渲染示例、API 表格与无障碍说明。
 */
import type { ComponentDoc } from "./registry.types";

export const AI_SURFACE_AGENT_DOC: ComponentDoc = {
  slug: "ai-surface-agent",
  name: "AI Surface Agent",
  description:
    "智能体高阶领域语义渲染包：在核心语义视图协议之上预装 rank 5 领域渲染器，开箱桥接敏感操作审批、代码差异审阅、工具调用轨迹、生成产物画布、知识引用溯源、层级树与可检索数据表。",
  category: "ai",
  registryName: "ai-surface-agent",
  usage: `import { AiSurfaceAgent } from "@/components/ui/ai-surface-agent";

export function Example() {
  return (
    <AiSurfaceAgent
      uischema={{
        main: {
          kind: "tool-call",
          toolName: "verify_surface_schema",
          status: "done",
          summary: "已完成语义节点契约校验",
        },
      }}
      onAction={(event) => console.log(event)}
      onResolve={(answer) => console.log(answer)}
    />
  );
}`,
  createdAt: "2026-11-24",
  specimens: [
    {
      slug: "approval-diff",
      name: "人机协同审批护栏与代码差异审阅",
      description:
        "组合 tool-call、diff 与 approval 语义节点，自动将授权批准与拒绝映射为结构化 SurfaceAnswer。",
      file: "ai-surface-agent/basic.tsx",
    },
    {
      slug: "knowledge-workspace",
      name: "生成产物画布、知识溯源与拓扑树",
      description:
        "在主视图与侧栏分区协同渲染 artifact 代码画布、citation 引用卡片与 tree 层级导航。",
      file: "ai-surface-agent/knowledge-workspace.tsx",
      directory: false,
    },
    {
      slug: "data-upgrade",
      name: "高阶检索数据表与组合框自动升权",
      description:
        "带搜索或排序特征的 table 自动升级为 DataTable，controlType='combobox' 或长枚举自动升级为可搜索 Combobox。",
      file: "ai-surface-agent/data-upgrade.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "uischema",
      type: "SurfaceView",
      defaultValue: "由 schema 自动推导",
      description: "顶层语义视图描述（支持 main、dock 与 layer 三个区域）。",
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
      defaultValue: "内置 8 项 agentSurfaceRenderers (rank 5)",
      description: "追加在 agentSurfaceRenderers 之后的自定义渲染器（rank >= 5 可接管覆盖）。",
    },
    {
      name: "streaming",
      type: "boolean",
      defaultValue: "false",
      description: "流式构建保护开关，锁定审批、差异应用与重试等操作。",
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
      description: "全局只读模式，阻止组合框、审批、差异应用、表格行与树节点修改动作。",
    },
    {
      name: "required",
      type: "boolean",
      defaultValue: "false",
      description: "标记表单容器整体的 aria-required 状态。",
    },
    {
      name: "labels",
      type: "Partial<AiSurfaceAgentLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖基础表单文案以及树形目录名称、组合框占位文案、默认知识域等领域文案。",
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
      description: "接收差异采纳、工具重试、树节点选择与表格行点击等非终结型动作。",
    },
    {
      name: "onResolve",
      type: "(answer: SurfaceAnswer) => void",
      defaultValue: "—",
      description: "接收审批卡片批准/拒绝及表单提交/取消决议。",
    },
  ],
  accessibility: [
    "审批护栏策略项具备独立 aria-pressed 语义，代码差异行复选框附带行号无障碍标签。",
    "层级树遵循 tree / treeitem 键盘方向键规范，组合框与检索数据表均保持单层高对比焦点环。",
    "支持 disabled、readOnly、required 与顶层 error（role='alert' + aria-invalid）语义。",
  ],
};
