import TimePickerBasicDemo from "@/demos/time-picker/basic";
import TimePickerConstraintsDemo from "@/demos/time-picker/constraints";
import TimePickerFormDemo from "@/demos/time-picker/form";
import TimePickerTypableDemo from "@/demos/time-picker/typable";
import type { ComponentDoc } from "./registry.types";

export const TIME_PICKER_DOC: ComponentDoc = {
  slug: "time-picker",
  name: "TimePicker",
  description:
    "时间选择器：可键盘输入的触发器搭配 scroll-snap 滚动列浮层，支持分钟步长吸附、12/24 小时制、min/max 与自定义禁用时段，值以 24h 字符串存储。",
  category: "forms",
  registryName: "time-picker",
  dependencies: ["@base-ui/react", "class-variance-authority", "lucide-react"],
  usage: `import { TimePicker } from "@/components/ui/time-picker";

export function Demo() {
  return (
    <TimePicker
      label="开始时间"
      step={15}
      min="09:00"
      max="18:00"
      showNow
      clearable
      defaultValue="09:30"
      onValueChange={(value) => console.log(value)}
    />
  );
}`,
  createdAt: "2026-12-09",
  specimens: [
    {
      slug: "basic",
      name: "滚动列浮层",
      description:
        "点击触发器展开时/分滚动列，点击选项组合提交，「现在」一键设为吸附后的当前时间。",
      file: "time-picker/basic.tsx",
      Demo: TimePickerBasicDemo,
    },
    {
      slug: "typable",
      name: "可输入与步长吸附",
      description:
        "键入「938」「下午2:30」等自由格式，Enter/失焦解析并吸附到 15 分钟档位，非法输入回退提示。",
      file: "time-picker/typable.tsx",
      Demo: TimePickerTypableDemo,
    },
    {
      slug: "constraints",
      name: "营业时段约束",
      description:
        "min/max 限定营业时间，午休时段通过 isTimeUnavailable 禁用，滚动列灰化与输入拦截双重生效。",
      file: "time-picker/constraints.tsx",
      Demo: TimePickerConstraintsDemo,
    },
    {
      slug: "form",
      name: "表单提交与校验",
      description:
        "name 渲染隐藏 input 参与 FormData 提交，required 缺失时展示校验错误，12 小时制展示但存储恒为 24h。",
      file: "time-picker/form.tsx",
      Demo: TimePickerFormDemo,
    },
  ],
  api: [
    {
      name: "value / defaultValue",
      type: "string | null",
      defaultValue: "null",
      description: '受控 / 非受控值，格式 "HH:mm" 或 "HH:mm:ss"（24h 存储）',
    },
    {
      name: "granularity",
      type: '"minute" | "second"',
      defaultValue: '"minute"',
      description: "精度为秒时浮层增加秒列、序列化保留秒",
    },
    {
      name: "hourCycle",
      type: "12 | 24",
      defaultValue: "24",
      description: "显示制式；12 制展示上午/下午列，存储恒为 24h",
    },
    {
      name: "step",
      type: "number",
      defaultValue: "5",
      description: "分钟步长：滚动列分档与输入吸附均按此对齐",
    },
    {
      name: "min / max / isTimeUnavailable",
      type: "string / string / (time) => boolean",
      defaultValue: "—",
      description: "可选时段约束：滚动列灰化禁用项，输入越界拦截提示",
    },
    {
      name: "clearable / showNow",
      type: "boolean",
      defaultValue: "true / false",
      description: "清空按钮与浮层「现在」快捷键",
    },
    {
      name: "label / hint / error / placeholder / size / variant / radius",
      type: "对齐 DatePicker",
      defaultValue: "—",
      description: "触发器字段体系：标签、辅助文案、校验错误与外观变体",
    },
    {
      name: "name",
      type: "string",
      defaultValue: "—",
      description: "提供后渲染隐藏 input，序列化值参与表单提交",
    },
  ],
  accessibility: [
    "触发器为 role=combobox 输入框并同步 aria-expanded / aria-invalid，错误提示通过 role=alert 即时播报。",
    "滚动列使用 listbox/option 语义，支持 ArrowUp/Down 步进、PageUp/Down 大跳与数字 typeahead，禁用项带 aria-disabled。",
    "键盘输入路径完整：数字自动成段、Enter 提交、Escape 还原，非法输入回退而非静默失败。",
    "浮层开合动效与滚动吸附均遵循 prefers-reduced-motion 降级。",
  ],
};
