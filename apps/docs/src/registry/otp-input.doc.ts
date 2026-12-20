/**
 * OTP Input 的文档数据。
 */
import type { ComponentDoc } from "./registry.types";

export const OTP_INPUT_DOC: ComponentDoc = {
  slug: "otp-input",
  name: "OTP Input",
  description:
    "一次性验证码输入框，支持连体分组、柔灰填充与极简下划线四种风格、自动推进、整段粘贴与弹簧落位反馈。",
  category: "forms",
  registryName: "otp-input",
  usage: `import { useState } from "react";
import { OtpInput } from "@/components/ui/otp-input";

export function VerifyCode({ verify }: { verify: (code: string) => Promise<boolean> }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string>();

  return (
    <OtpInput
      label="验证码"
      variant="grouped"
      length={6}
      separatorAt={3}
      required
      value={code}
      onValueChange={(next) => {
        setCode(next);
        setError(undefined);
      }}
      onComplete={async (value) => {
        if (!(await verify(value))) setError("验证码错误，请重新输入");
      }}
      error={error}
    />
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "otp-input-basic",
      name: "6 位连体验证码输入",
      description: "自动过滤非数字字符、自动推进焦点并支持一次性粘贴完整安全码，填满后呈现成功态。",
      file: "otp-input/basic.tsx",
    },
    {
      slug: "variants",
      name: "四种视觉风格与尺寸",
      description: "展示 default、grouped 连体分组、filled 柔灰填充与 underline 下划线风格。",
      file: "otp-input/variants.tsx",
      directory: false,
    },
    {
      slug: "pin",
      name: "4 位掩码 PIN 安全输入",
      description: "通过 length={4}、filled 风格与 mask 属性隐藏明文字符，适合支付与敏感操作校验。",
      file: "otp-input/pin.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "成功、错误与字母数字校验态",
      description: "展示 status 反馈、error 错误提示（aria-invalid）与字母数字混合模式。",
      file: "otp-input/states.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "variant",
      type: `"default" | "grouped" | "filled" | "underline"`,
      defaultValue: `"default"`,
      description: "槽位视觉形态：独立描边、紧凑连体分组、柔灰填充、极简下划线。",
    },
    {
      name: "size",
      type: `"sm" | "md" | "lg"`,
      defaultValue: `"md"`,
      description: "槽位尺寸。",
    },
    {
      name: "length",
      type: "number",
      defaultValue: "6",
      description: "验证码输入位数。",
    },
    {
      name: "separatorAt",
      type: "number",
      defaultValue: "-",
      description: "在第几位前插入分隔符（如 6 位码传 3）。",
    },
    {
      name: "separator",
      type: "ReactNode",
      defaultValue: "短横线",
      description: "自定义分隔符节点。",
    },
    {
      name: "status",
      type: `"default" | "success" | "error"`,
      defaultValue: `"default"`,
      description: "验证成功或失败的视觉状态反馈。",
    },
    {
      name: "invalid",
      type: "boolean",
      defaultValue: "false",
      description: "强制进入错误态并设置 aria-invalid。",
    },
    {
      name: "label",
      type: "ReactNode",
      defaultValue: "-",
      description: "可见的组标签；省略时以 aria-label 或 labels.group 作为隐藏标签。",
    },
    {
      name: "hint",
      type: "ReactNode",
      defaultValue: "-",
      description: "下方辅助提示。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "-",
      description: "错误提示；传入时进入错误态、设置 aria-invalid 并以 role=alert 播报。",
    },
    {
      name: "validationType",
      type: `"numeric" | "alpha" | "alphanumeric" | "none"`,
      defaultValue: `"numeric"`,
      description: "允许输入的字符类型。",
    },
    {
      name: "mask",
      type: "boolean",
      defaultValue: "false",
      description: "是否掩码显示输入字符。",
    },
    {
      name: "value",
      type: "string",
      defaultValue: "-",
      description: "受控的验证码值。",
    },
    {
      name: "defaultValue",
      type: "string",
      defaultValue: `""`,
      description: "非受控的初始值。",
    },
    {
      name: "name",
      type: "string",
      defaultValue: "-",
      description: "原生表单字段名。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用全部槽位。",
    },
    {
      name: "readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "只读，可聚焦但不可编辑。",
    },
    {
      name: "required",
      type: "boolean",
      defaultValue: "false",
      description: "原生表单必填校验。",
    },
    {
      name: "labels",
      type: "Partial<OtpInputLabels>",
      defaultValue: "DEFAULT_OTP_INPUT_LABELS",
      description:
        "覆盖内部文案：group 为默认组名称，slot(position, length) 为第 2 位起各槽位的无障碍名称。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "-",
      description: "根节点类名。",
    },
    {
      name: "style",
      type: "CSSProperties",
      defaultValue: "-",
      description: "根节点内联样式。",
    },
    {
      name: "onValueChange",
      type: "(value: string) => void",
      defaultValue: "-",
      description: "任一位输入或删除后回调完整值。",
    },
    {
      name: "onComplete",
      type: "(value: string) => void",
      defaultValue: "-",
      description: "全部槽位填满时触发。",
    },
  ],
  accessibility: [
    '首位槽位原生绑定 label，其余槽位声明独立序数标签，自动支持 autocomplete="one-time-code"。',
    "支持左右方向键移动、Backspace 退格删除以及整段粘贴分发；传入 error 时通过 aria-invalid 与 alert 播报。",
    "用户要求减少动态效果时跳过槽位弹出缩放动画。",
  ],
};
