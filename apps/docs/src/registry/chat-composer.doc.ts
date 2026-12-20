/**
 * ChatComposer 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const CHAT_COMPOSER_DOC: ComponentDoc = {
  slug: "chat-composer",
  name: "ChatComposer",
  description:
    "带模型选择、语音录入、应用连接与审批请求的对话输入框。全部模型、应用、文件夹与工具选项均由使用者提供，适合能调用工具的助手主输入区。",
  category: "ai",
  registryName: "chat-composer",
  usage: `import { ChatComposer } from "@/components/ui/chat-composer";

const models = [
  { id: "auto", name: "Auto" },
  { id: "pro", name: "Reasoning Pro" },
];

export function Demo() {
  return (
    <ChatComposer
      models={models}
      folders={["Research", "Docs"]}
      onSend={(message, details) => console.log(message, details)}
    />
  );
}`,
  createdAt: "2026-12-14",
  specimens: [
    {
      slug: "chat-composer-basic",
      name: "完整输入框",
      description: "切换模型、在文件夹中工作、连接应用；点击语音输入查看逐字转写，插入或放弃录音。",
      file: "chat-composer/basic.tsx",
    },
    {
      slug: "chat-composer-minimal",
      name: "最小输入框",
      description: "隐藏文件夹与应用连接，只保留模型选择与语音录入。",
      file: "chat-composer/minimal.tsx",
    },
  ],
  api: [
    { name: "value", type: "string", defaultValue: "—", description: "受控的输入内容。" },
    {
      name: "defaultValue",
      type: "string",
      defaultValue: '""',
      description: "非受控的初始输入内容。",
    },
    {
      name: "placeholder",
      type: "string",
      defaultValue: "labels.placeholder",
      description: "输入框占位文案。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用输入、菜单与发送。",
    },
    {
      name: "readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "只读模式：可查看内容，不能编辑或发送。",
    },
    {
      name: "required",
      type: "boolean",
      defaultValue: "false",
      description: "标记输入框为必填并声明 aria-required。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误提示，提供时展示 alert 文案并标记 aria-invalid。",
    },
    {
      name: "models",
      type: "readonly ChatComposerModel[]",
      defaultValue: "[]",
      description: "模型选项；为空时不渲染模型选择器。",
    },
    { name: "model", type: "string", defaultValue: "—", description: "受控的当前模型 id。" },
    {
      name: "defaultModel",
      type: "string",
      defaultValue: "models[0].id",
      description: "非受控的初始模型 id。",
    },
    {
      name: "folders",
      type: "readonly string[]",
      defaultValue: "[]",
      description: "文件夹选项；为空时不渲染文件夹入口。",
    },
    {
      name: "folder",
      type: "string | null",
      defaultValue: "—",
      description: "受控的当前文件夹，null 表示未选择。",
    },
    {
      name: "defaultFolder",
      type: "string | null",
      defaultValue: "null",
      description: "非受控的初始文件夹。",
    },
    {
      name: "apps",
      type: "readonly ChatComposerApp[]",
      defaultValue: "[]",
      description: "可连接的应用；为空时不渲染应用入口。",
    },
    {
      name: "connectedApps",
      type: "readonly string[]",
      defaultValue: "—",
      description: "受控的已连接应用 id 列表。",
    },
    {
      name: "defaultConnectedApps",
      type: "readonly string[]",
      defaultValue: "[]",
      description: "非受控的初始已连接应用 id 列表。",
    },
    {
      name: "tools",
      type: "readonly ChatComposerTool[]",
      defaultValue: "[]",
      description: "添加菜单中的自定义工具；需同时提供 onAttach。",
    },
    {
      name: "dictation",
      type: "string",
      defaultValue: "—",
      description: "语音识别文本；提供时渲染语音输入按钮并逐词呈现。",
    },
    {
      name: "approval",
      type: '"ask" | "auto" | "full"',
      defaultValue: "—",
      description: "受控的审批策略。",
    },
    {
      name: "defaultApproval",
      type: '"ask" | "auto" | "full"',
      defaultValue: '"ask"',
      description: "非受控的初始审批策略。",
    },
    {
      name: "approvalLoading",
      type: "boolean",
      defaultValue: "false",
      description: "审批策略加载中，按钮展示加载并声明 aria-busy。",
    },
    { name: "plan", type: "boolean", defaultValue: "—", description: "受控的计划模式开关。" },
    {
      name: "defaultPlan",
      type: "boolean",
      defaultValue: "false",
      description: "非受控的初始计划模式开关。",
    },
    {
      name: "tray",
      type: "boolean",
      defaultValue: "true",
      description: "是否显示底栏（文件夹与应用）；关闭时应用移入添加菜单。",
    },
    {
      name: "foot",
      type: "ReactNode",
      defaultValue: "—",
      description: "在组件底部插入的自定义内容。",
    },
    {
      name: "labels",
      type: "Partial<ChatComposerLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部全部按钮、菜单、审批策略与播报文案。",
    },
    {
      name: "onValueChange",
      type: "(value: string) => void",
      defaultValue: "—",
      description: "输入内容变化时触发。",
    },
    {
      name: "onSend",
      type: "(message: string, details: ChatComposerSendDetails) => void",
      defaultValue: "—",
      description:
        "Enter 或点击发送时触发。details 包含模型、文件夹、应用、审批策略、计划模式和输入来源。",
    },
    {
      name: "onModelChange",
      type: "(model: ChatComposerModel) => void",
      defaultValue: "—",
      description: "切换模型时回调。",
    },
    {
      name: "onFolderChange",
      type: "(folder: string | null) => void",
      defaultValue: "—",
      description: "切换或离开文件夹时回调。",
    },
    {
      name: "onConnectedAppsChange",
      type: "(connected: string[]) => void",
      defaultValue: "—",
      description: "切换应用连接状态后回调完整已连接 id 列表。",
    },
    {
      name: "onAttach",
      type: "(toolId: string) => void",
      defaultValue: "—",
      description: "选择自定义工具时回调工具 id；未提供时不渲染自定义工具。",
    },
    {
      name: "onApprovalChange",
      type: "(mode: ChatApprovalMode) => void",
      defaultValue: "—",
      description: "切换审批策略时回调。",
    },
    {
      name: "onRequestApproval",
      type: "() => void",
      defaultValue: "—",
      description: "打开审批菜单时触发，可用于拉取最新策略。",
    },
    {
      name: "onLearnMore",
      type: "() => void",
      defaultValue: "—",
      description: "点击审批面板「了解更多」时触发；省略时展开内置说明。",
    },
    {
      name: "onPlanChange",
      type: "(plan: boolean) => void",
      defaultValue: "—",
      description: "切换计划模式时回调。",
    },
  ],
  accessibility: [
    "Enter 发送，Shift+Enter 换行。菜单支持上下方向键、Home 和 End，Enter 或空格选择，Esc 关闭并恢复焦点。",
    "模型与文件夹使用 listbox，应用菜单使用 menuitemcheckbox，均通过 aria-activedescendant 同步高亮。",
    "错误提示以 role=alert 播报并经 aria-describedby 关联输入框；录音、发送与连接变化通过 polite 实时区域播报。",
  ],
};
