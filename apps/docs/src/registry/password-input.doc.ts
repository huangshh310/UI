/**
 * PasswordInput 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { PasswordInputBasic } from "@/demos/password-input/basic";
import type { ComponentDoc } from "./registry.types";

export const PASSWORD_INPUT_DOC: ComponentDoc = {
  slug: "password-input",
  name: "PasswordInput",
  description: "带显隐切换按钮的密码输入框，输入行为沿用 Input 与原生 password 控件。",
  category: "forms",
  registryName: "password-input",
  dependencies: [
    "@base-ui/react",
    "class-variance-authority",
    "clsx",
    "tailwind-merge",
    "lucide-react",
  ],
  usage: `import { PasswordInput } from "@/components/ui/password-input";

export function Demo() {
  return <PasswordInput label="密码" placeholder="输入密码" />;
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "password-input-basic",
      name: "基本用法",
      description: "展示密码显隐切换、辅助说明与错误状态。",
      file: "password-input/basic.tsx",
      Demo: PasswordInputBasic,
    },
  ],
  api: [
    {
      name: "revealed / defaultRevealed",
      type: "boolean",
      defaultValue: "false",
      description: "受控或非受控的明文可见状态。",
    },
    {
      name: "onRevealedChange",
      type: "(revealed: boolean) => void",
      defaultValue: "—",
      description: "显隐状态变化回调。",
    },
    {
      name: "revealable",
      type: "boolean",
      defaultValue: "true",
      description: "是否显示显隐切换按钮。",
    },
  ],
  accessibility: [
    "切换按钮使用“显示密码/隐藏密码”的明确可访问名称，并暴露 aria-pressed。",
    "隐藏时保持原生 type=password 的自动填充与密码管理器语义。",
  ],
};
