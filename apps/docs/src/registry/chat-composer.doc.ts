/**
 * ChatComposer 的文档数据:示例清单、API 表格、可访问性说明。
 */
import { ChatComposerBasic } from "@/demos/chat-composer/basic";
import { ChatComposerMinimal } from "@/demos/chat-composer/minimal";
import type { ComponentDoc } from "./registry.types";

export const CHAT_COMPOSER_DOC: ComponentDoc = {
  slug: "chat-composer",
  name: "ChatComposer",
  description:
    "带模型选择、语音录入、应用连接与审批请求的对话输入框。适合能调用工具的助手主输入区。",
  category: "ai",
  registryName: "chat-composer",
  dependencies: ["@base-ui/react", "clsx", "tailwind-merge", "lucide-react"],
  usage: `import { ChatComposer } from "@/components/ui/chat-composer";

export function Demo() {
  return <ChatComposer onSend={(message, details) => console.log(message, details)} />;
}`,
  createdAt: "2026-12-14",
  specimens: [
    {
      slug: "chat-composer-basic",
      name: "完整输入框",
      description: "切换模型、在文件夹中工作、连接应用;点击语音输入查看逐字转写,插入或放弃录音。",
      file: "chat-composer/basic.tsx",
      Demo: ChatComposerBasic,
    },
    {
      slug: "chat-composer-minimal",
      name: "最小输入框",
      description: "隐藏文件夹与应用连接,只保留模型选择与语音录入。",
      file: "chat-composer/minimal.tsx",
      Demo: ChatComposerMinimal,
    },
  ],
  api: [
    {
      name: "onSend",
      type: "(message, details) => void",
      defaultValue: "无",
      description:
        "Enter 或点击发送时触发。details 包含模型、文件夹、应用、审批策略、计划模式和输入来源（typed 或 voice）。发送后清空输入框。",
    },
    {
      name: "models / onModelChange",
      type: "ChatComposerModel[] / (model) => void",
      defaultValue: "defaultModels",
      description: "模型列表提供 id、name 和可选 logo,首项默认选中。",
    },
    {
      name: "folders / folder / onFolderChange",
      type: "string[] / string | null / (folder) => void",
      defaultValue: "defaultFolders",
      description: "再次选择同一文件夹会离开并回调 null。传入空数组隐藏文件夹入口。",
    },
    {
      name: "apps / connectedApps / onAppsChange",
      type: "ChatComposerApp[] / string[] / (connected) => void",
      defaultValue: 'defaultApps / ["gmail"]',
      description: "应用提供 id、name 与 logo;菜单使用 menuitemcheckbox,回调返回全部已连接 id。",
    },
    {
      name: "dictation",
      type: "string",
      defaultValue: "内置示例文本",
      description: "语音录入时逐字出现的演示转写;接入真实语音识别后可替换。",
    },
    {
      name: "loadMs / onRequestApproval",
      type: "number / () => void",
      defaultValue: "1300",
      description: "点击请求批准后按钮进入加载态并声明 aria-busy,loadMs 后恢复。",
    },
    {
      name: "approval / onApprovalChange / onLearnMore",
      type: "ChatApprovalMode / (mode) => void / () => void",
      defaultValue: "ask",
      description:
        "可选请求批准、代我批准和完全访问。由宿主应用执行权限检查，也可自定义了解更多的操作。",
    },
    {
      name: "tray / foot",
      type: "boolean / ReactNode",
      defaultValue: "true / 无",
      description: "隐藏底栏后可从添加菜单连接应用。foot 可在下方插入自定义内容。",
    },
    {
      name: "placeholder / onAttach",
      type: "string / (item: ChatAttachment) => void",
      defaultValue: "Start by typing...",
      description: "输入框占位符。点击加号打开菜单，选定附件或工具后将对应标识传给 onAttach。",
    },
  ],
  accessibility: [
    "Enter 发送,Shift+Enter 换行。菜单支持上下方向键、Home 和 End,Enter 或空格选择,Esc 关闭并恢复焦点。",
    "模型与文件夹使用 listbox,应用菜单使用 menuitemcheckbox,均通过 aria-activedescendant 同步高亮。",
    "录音、发送与连接变化通过 polite 实时区域播报;点击卡片任意空白处聚焦输入框。",
  ],
};
