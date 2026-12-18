import { MemoryGraphBasic } from "@/demos/memory-graph/basic";
import { MemoryGraphLearning } from "@/demos/memory-graph/learning";
import { MemoryGraphOverflow } from "@/demos/memory-graph/overflow";
import type { ComponentDoc } from "./registry.types";

export const MEMORY_GRAPH_DOC: ComponentDoc = {
  slug: "memory-graph",
  name: "Memory Graph",
  description:
    "查看智能体记住了什么、正在调用哪些工具。沿连线追溯记忆的来源和更新记录，按需停用记忆或调整工具权限。",
  category: "ai",
  registryName: "memory-graph",
  dependencies: ["@base-ui/react", "lucide-react", "clsx", "tailwind-merge"],
  usage: `import { MemoryGraph, type Memory, type MemoryTool } from "@/components/ui/memory-graph";

const memories: Memory[] = [
  { id: "review", text: "周三评审", source: "项目周报", via: "wiki" },
  { id: "release", text: "周五发布", related: ["review"], via: "wiki" },
];
const tools: MemoryTool[] = [
  { id: "wiki", name: "知识库", access: "只读", scope: "项目文档" },
];

export function Demo() {
  return (
    <MemoryGraph
      agent={{ id: "assistant", name: "项目助手" }}
      memories={memories}
      tools={tools}
      using={["wiki"]}
      recalling={["release"]}
    />
  );
}`,
  createdAt: "2026-12-18",
  specimens: [
    {
      slug: "basic",
      name: "个人助手的记忆与权限",
      description:
        "打开上线日期可追溯到 Notion 和设计预算。点击卡片切换使用权限，遗忘后可逐条撤销。点击个人助手可连接工具或添加文件，示例只在本页记录文件名，不读取内容或上传文件。",
      file: "memory-graph/basic.tsx",
      Demo: MemoryGraphBasic,
    },
    {
      slug: "learning",
      name: "学习新排期，保留旧记录",
      description:
        "点击更新排期，发布助手从日历得知发布日改为周五。打开新旧记忆可互相跳转，再查看验收安排，观察助手如何同时回忆新日期和验收规则。",
      file: "memory-graph/learning.tsx",
      Demo: MemoryGraphLearning,
      directory: false,
    },
    {
      slug: "overflow",
      name: "查看折叠的记忆与工具",
      description:
        "打开更多记忆，选择保留原始录音，可跳转到同样折叠的录音库或查看录音授权要求。点击访谈助手可浏览完整清单。",
      file: "memory-graph/overflow.tsx",
      Demo: MemoryGraphOverflow,
      directory: false,
    },
  ],
  api: [
    {
      name: "agent",
      type: "MemoryAgent",
      defaultValue: "必填",
      description: "中心的智能体。更换 id 会关闭当前详情并重置图谱的交互状态。",
    },
    {
      name: "MemoryAgent",
      type: "{ id: string; name: string; subtitle?: string; logo?: ReactNode }",
      defaultValue: "类型",
      description:
        "空闲时显示 subtitle，省略时显示记忆数量。学习、调用工具或回忆时显示当前活动。logo 可替换默认点阵图标。",
    },
    {
      name: "memories",
      type: "readonly Memory[]",
      defaultValue: "必填",
      description:
        "每条记忆使用稳定且唯一的 id。新 id 会触发学习提示。超过 6 条时，前 5 条单独展示，其余合并为一张可展开的卡片。",
    },
    {
      name: "Memory",
      type: "{ id: string; text: string; source?: string; tag?: string; artifact?: MemoryArtifact; via?: string; related?: readonly string[]; replaces?: string; outdated?: boolean; learned?: number; uses?: number; disabled?: boolean }",
      defaultValue: "类型",
      description:
        "text 是记忆正文，source 说明来源，tag 在详情中标注分类。learned 为记录时间的毫秒时间戳，uses 为使用次数。disabled 为 true 时保留详情并停止回忆。",
    },
    {
      name: "MemoryArtifact",
      type: "{ name: string; kind?: string; logo?: ReactNode; href?: string }",
      defaultValue: "类型",
      description:
        "记忆对应的文件、对话或链接。默认根据 kind 或文件扩展名选择图标，可用 logo 替换。只有绝对 HTTP 或 HTTPS 地址会在详情中生成可打开的链接。",
    },
    {
      name: "Memory.via",
      type: "string",
      defaultValue: "无",
      description: "来源工具的 id。记忆详情可跳转到该工具，工具详情也会列出来自它的记忆。",
    },
    {
      name: "Memory.related",
      type: "readonly string[]",
      defaultValue: "无",
      description: "关联记忆的 id 列表。只需在一端声明，两端详情都可跳转。",
    },
    {
      name: "Memory.replaces / outdated",
      type: "string / boolean",
      defaultValue: "无 / false",
      description:
        "新记忆的 replaces 指向旧记忆的 id。两条记录同时保留时，旧记忆自动标为已过时。也可用 outdated 单独标记过时内容。",
    },
    {
      name: "tools",
      type: "readonly MemoryTool[]",
      defaultValue: "必填",
      description:
        "已连接的工具，每项使用稳定且唯一的 id。与记忆分开计数，超过 6 个时同样保留前 5 个，其余可展开查看。",
    },
    {
      name: "MemoryTool",
      type: "{ id: string; name: string; logo?: ReactNode; access?: string; scope?: string; note?: string; used?: number; calls?: number; disabled?: boolean }",
      defaultValue: "类型",
      description:
        "logo 为工具图标，缺省时取名称首字。access 和 scope 说明权限和范围，note 描述最近操作。used 为上次使用的毫秒时间戳，calls 为调用次数。disabled 为 true 时停用工具。",
    },
    {
      name: "using",
      type: "readonly string[]",
      defaultValue: "[]",
      description:
        "正在调用的工具 id。忽略未连接或已停用的工具。折叠项有活动时，汇总卡片也会提示。",
    },
    {
      name: "recalling",
      type: "readonly string[]",
      defaultValue: "[]",
      description: "正在回忆的记忆 id。忽略不存在或已停用的记忆，可与 using 同时使用。",
    },
    {
      name: "title",
      type: "string",
      defaultValue: "智能体名称 + 的记忆与工具",
      description: "顶部标题，同时作为图谱区域的默认无障碍名称。",
    },
    {
      name: "now",
      type: "number",
      defaultValue: "当前时间",
      description:
        "计算工具上次使用时间的基准，单位为毫秒。默认每分钟刷新，传入固定时间戳可展示历史快照。",
    },
    {
      name: "formatDate",
      type: "(ms: number) => string",
      defaultValue: "中文日期",
      description: "自定义详情中的绝对日期。工具的上次使用时间优先显示相对时间。",
    },
    {
      name: "catalog",
      type: "readonly MemoryTool[]",
      defaultValue: "无",
      description:
        "与 onAddTool 一起提供可连接的工具。添加面板按 id 排除 tools 中已有的项，包括已停用的工具。",
    },
    {
      name: "onSelect",
      type: "(memory: Memory | null) => void",
      defaultValue: "无",
      description: "打开记忆详情时回传该记忆。退出记忆详情、切换到工具或移除选中项时回传 null。",
    },
    {
      name: "onToggle",
      type: '(kind: "memory" | "tool", id: string, enabled: boolean) => void',
      defaultValue: "无",
      description:
        "提供后在详情中显示 Switch。由调用方把对应项的 disabled 更新为 !enabled，并传回新的 memories 或 tools。",
    },
    {
      name: "onForget",
      type: "(memory: Memory) => void",
      defaultValue: "无",
      description: "提供后显示遗忘按钮。点击时回传记忆并关闭面板，调用方负责移除记录和处理撤销。",
    },
    {
      name: "onAddTool",
      type: "(tool: MemoryTool) => void",
      defaultValue: "无",
      description: "点击目录项时回传所选工具。调用方完成授权后将工具加入 tools。",
    },
    {
      name: "onAddFiles",
      type: "(files: File[]) => void",
      defaultValue: "无",
      description:
        "提供后可从智能体面板选择或拖入多个文件。组件只回传文件列表，文件处理和记忆更新由调用方负责。",
    },
    {
      name: "className / ref",
      type: "string / Ref<HTMLDivElement>",
      defaultValue: "无",
      description: "传给根容器。支持 div 原生属性，children、onSelect 和 onToggle 除外。",
    },
  ],
  accessibility: [
    "按 Tab 在记忆、智能体和工具之间移动，也可用左右方向键切换。上下方向键在同组卡片间移动，Home 和 End 跳到首尾。",
    "按 Enter 或空格打开详情，按 Esc 关闭并返回触发卡片。关联记忆和来源工具都可以通过面板内的按钮访问。",
    "活动、停用和过时状态有文字提示。学习新记忆、连接工具、开始调用或回忆时，读屏软件会收到播报。",
    "窄容器中智能体置顶，记忆和工具分组纵向排列。系统开启减少动态效果时，保留活动标记并停用流动动画。",
  ],
};
