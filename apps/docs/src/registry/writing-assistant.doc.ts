import { WritingAssistantBasic } from "@/demos/writing-assistant/basic";
import { WritingAssistantClassic } from "@/demos/writing-assistant/classic";
import type { ComponentDoc } from "./registry.types";

export const WRITING_ASSISTANT_DOC: ComponentDoc = {
  slug: "writing-assistant",
  name: "Writing Assistant",
  category: "ai",
  registryName: "writing-assistant",
  createdAt: "2026-12-20",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  description:
    "紧凑嵌入式写作辅助对话卡片，内置柔和氛围背景、快捷写作指令胶囊、模拟语音听写与一键开启新对话能力。",
  usage: `import { WritingAssistant } from "@/components/ui/writing-assistant";

export function Demo() {
  return (
    <WritingAssistant
      name="墨羽助手"
      greeting="今天想写点什么？"
      suggestions={["润色这封邮件", "精简内容篇幅"]}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 快捷建议与语音听写",
      description:
        "点击建议胶囊可立即生成改写回复，点击麦克风按钮可演示实时语音听写并支持 Enter 发送。",
      file: "writing-assistant/basic.tsx",
      Demo: WritingAssistantBasic,
    },
    {
      slug: "classic",
      name: "Classic · 胶囊输入栏外观",
      description: "采用 Classic 外托盘与悬浮圆角输入栏，适合嵌入侧边栏或富文本编辑器旁侧。",
      file: "writing-assistant/classic.tsx",
      Demo: WritingAssistantClassic,
      directory: false,
    },
  ],
  api: [
    {
      name: "name / tagline / greeting",
      type: "string",
      defaultValue: "内置中文文案",
      description: "助手名称、副标题及空状态欢迎语。",
    },
    {
      name: "suggestions / placeholder",
      type: "readonly string[] / string",
      defaultValue: "4 项默认建议",
      description: "空状态快捷写作指令胶囊与输入框占位提示。",
    },
    {
      name: "respond / dictation",
      type: "(msg: string) => string | Promise<string> / string",
      defaultValue: "内置模拟回复",
      description: "自定义异步回复处理器与模拟听写文本。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "Clean 卡片或 Classic 胶囊输入栏外观。",
    },
  ],
  accessibility: [
    '对话记录区域声明 aria-live="polite" 与 tabIndex={0}，新回复生成时自动向辅助技术播报且支持键盘滚动。',
    "语音听写按钮暴露 aria-pressed 状态，输入框支持 Enter 发送与 Shift+Enter 换行。",
  ],
};
