/**
 * Lock Input 的文档数据。
 */
import type { ComponentDoc } from "./registry.types";

export const LOCK_INPUT_DOC: ComponentDoc = {
  slug: "lock-input",
  name: "Lock Input",
  description:
    "聚焦时聚焦环由中心收拢锁定到边框上的输入框，提供多种视觉变体、尺寸、圆角与可切换锁定、一键复制、一键清空、密码显隐和字数统计能力。",
  category: "forms",
  registryName: "lock-input",
  usage: `import { useState } from "react";
import { LockInput } from "@/components/ui/lock-input";

export function Demo() {
  const [email, setEmail] = useState("");
  const [locked, setLocked] = useState(false);
  const error = email && !email.includes("@") ? "请输入有效的邮箱地址" : undefined;

  return (
    <LockInput
      label="工作邮箱"
      placeholder="you@studio.dev"
      required
      value={email}
      onValueChange={setEmail}
      error={error}
      lockable
      locked={locked}
      onLockedChange={setLocked}
      clearable
    />
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "lock-input-basic",
      name: "聚焦锁定与只读复制",
      description: "聚焦时焦点环向边框平滑收拢锁定；支持清空按钮与等宽只读锁定复制态。",
      file: "lock-input/basic.tsx",
    },
    {
      slug: "variants",
      name: "视觉变体、圆角与锁定环配色",
      description:
        "涵盖 default、filled、ghost、underline 四种外观，以及胶囊圆角（radius=full）与中性单色焦点环。",
      file: "lock-input/variants.tsx",
      directory: false,
    },
    {
      slug: "sizes",
      name: "尺寸规格、前后缀与快捷键角标",
      description: "提供 sm、md、lg 三档尺寸，支持图标或文本前后缀以及键盘快捷键提示。",
      file: "lock-input/sizes.tsx",
      directory: false,
    },
    {
      slug: "interactive",
      name: "可切换锁定、密钥显隐与字数统计",
      description:
        "支持点击锁图标在只读与可编辑间切换、密码/令牌明文切换、一键复制与底部字数计数。",
      file: "lock-input/interactive.tsx",
      directory: false,
    },
    {
      slug: "error",
      name: "只读锁定、错误校验与禁用态",
      description: "展示生产密钥锁定复制、触发 aria-invalid 的错误校验态以及禁用态。",
      file: "lock-input/error.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "variant",
      type: '"default" | "filled" | "ghost" | "underline"',
      defaultValue: '"default"',
      description: "输入框视觉风格：卡片描边、柔灰填充、极简透明或底部基线。",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: "输入框尺寸规格。",
    },
    {
      name: "radius",
      type: '"md" | "lg" | "full"',
      defaultValue: '"lg"',
      description: "外框圆角规格（underline 变体始终保持直角底线）。",
    },
    {
      name: "ringTone",
      type: '"signal" | "neutral"',
      defaultValue: '"signal"',
      description: "聚焦锁定环配色倾向：品牌信号色或纯中性单色。",
    },
    {
      name: "mono",
      type: "boolean",
      defaultValue: "false",
      description: "使用等宽数字字体，适合项目 ID、API Key、域名与 Token。",
    },
    {
      name: "value",
      type: "string",
      defaultValue: "-",
      description: "受控输入值；配合 onValueChange 由使用者维护。",
    },
    {
      name: "defaultValue",
      type: "string",
      defaultValue: "-",
      description: "非受控初始值。",
    },
    {
      name: "label",
      type: "string",
      defaultValue: "-",
      description: "输入框上方标签，自动通过 htmlFor / id 关联。",
    },
    {
      name: "labelExtra",
      type: "ReactNode",
      defaultValue: "-",
      description: "标签右侧补充信息（如必填标记或状态提示）。",
    },
    {
      name: "hint",
      type: "string",
      defaultValue: "-",
      description: "底部辅助说明，无错误时通过 aria-describedby 关联。",
    },
    {
      name: "error",
      type: "string",
      defaultValue: "-",
      description: "错误提示；传入后触发 aria-invalid 与 alert 播报，并优先作为描述信息。",
    },
    {
      name: "required",
      type: "boolean",
      defaultValue: "false",
      description: "原生必填约束。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用输入与全部微按钮。",
    },
    {
      name: "readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "原生只读；与锁定态叠加生效。",
    },
    {
      name: "locked",
      type: "boolean",
      defaultValue: "-",
      description: "受控锁定态：转为只读并展示锁图标。",
    },
    {
      name: "defaultLocked",
      type: "boolean",
      defaultValue: "false",
      description: "非受控初始锁定态。",
    },
    {
      name: "lockable",
      type: "boolean",
      defaultValue: "false",
      description: "允许点击右侧锁图标切换锁定与可编辑状态。",
    },
    {
      name: "clearable",
      type: "boolean",
      defaultValue: "false",
      description: "可编辑且存在内容时显示清空按钮，点击后清空并归还焦点。",
    },
    {
      name: "copyable",
      type: "boolean",
      defaultValue: "false",
      description: "显示一键复制按钮并附带确认图标反馈。",
    },
    {
      name: "revealable",
      type: "boolean",
      defaultValue: "false",
      description: '当 type="password" 时显示明文/密文切换按钮。',
    },
    {
      name: "showCount",
      type: "boolean",
      defaultValue: "false",
      description: "在底部展示字数统计，传入 maxLength 时显示「当前 / 上限」。",
    },
    {
      name: "shortcut",
      type: "string",
      defaultValue: "-",
      description: "右侧键盘快捷键提示角标（如 ⌘K）。",
    },
    {
      name: "prefix",
      type: "ReactNode",
      defaultValue: "-",
      description: "输入框左侧附加内容（图标、协议头或单位）。",
    },
    {
      name: "suffix",
      type: "ReactNode",
      defaultValue: "-",
      description: "输入框右侧附加内容。",
    },
    {
      name: "labels",
      type: "Partial<LockInputLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖清空、显隐、复制、锁定按钮的无障碍名称与字数统计模板 count(length, max)。",
    },
    {
      name: "containerClassName",
      type: "string",
      defaultValue: "-",
      description: "外层容器类名；className 作用于 input 元素。",
    },
    {
      name: "onValueChange",
      type: "(value: string) => void",
      defaultValue: "-",
      description: "输入值变化（含一键清空）时回调新值。",
    },
    {
      name: "onLockedChange",
      type: "(locked: boolean) => void",
      defaultValue: "-",
      description: "锁定态切换时回调。",
    },
    {
      name: "onClear",
      type: "() => void",
      defaultValue: "-",
      description: "点击清空按钮后回调。",
    },
    {
      name: "onCopy",
      type: "(value: string) => void",
      defaultValue: "-",
      description: "复制成功后回调当前文本。",
    },
  ],
  accessibility: [
    "基于原生 input，自动通过 htmlFor 与 aria-describedby 关联标签、说明和错误提示。",
    '错误态通过 role="alert" 与 aria-invalid="true" 通知辅助技术。',
    "锁切换、显隐切换、清空与复制微按钮均提供语义化 aria-label 与 aria-pressed 状态。",
    "减少动态效果时焦点环过渡自动压缩，不依赖动画表达焦点。",
  ],
};
