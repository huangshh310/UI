/** 表单输入类内核组件的跨框架文档。 */
import type { KernelComponentDoc } from "../types";
import { booleanAttribute, kernelExample, numberAttribute, stringAttribute } from "./api";

const INPUT = `<matt-input>
  <input type="email" placeholder="you@example.com" aria-label="邮箱">
</matt-input>`;
const TEXTAREA = `<matt-textarea rows="4">
  <textarea rows="4" placeholder="写一段说明……" aria-label="说明"></textarea>
</matt-textarea>`;
const CHECKBOX = `<matt-checkbox label="接收产品更新" checked>
  <input type="checkbox" checked aria-label="接收产品更新">
</matt-checkbox>`;
const SWITCH = `<matt-switch label="自动保存" checked>
  <button type="button" role="switch" aria-checked="true" aria-label="自动保存"></button>
</matt-switch>`;
const TOGGLE = `<matt-toggle pressed>
  <button type="button" aria-pressed="true">固定</button>
</matt-toggle>`;
const SLIDER = `<matt-slider value="60" min="0" max="100" label="音量" style="--matt-slider-percent: 60%">
  <input type="range" min="0" max="100" value="60" aria-label="音量">
</matt-slider>`;

export const inputDocs = {
  input: {
    markup: INPUT,
    interaction: { eventName: "input", readout: "(event.target as HTMLInputElement).value" },
    summary: "跨框架单行输入内核，保留原生 input 行为并向外同步 value 与 input 事件。",
    examples: [
      kernelExample("basic", "单行输入", "输入时同步 value attribute 并转发 input 事件。", INPUT),
    ],
    api: [
      stringAttribute("matt-input.value", "当前输入值"),
      stringAttribute("matt-input.placeholder", "占位文本"),
      stringAttribute("matt-input.type", "原生 input type", '"text"'),
      booleanAttribute("matt-input.disabled", "禁用输入"),
    ],
    sourceFiles: ["input.ts"],
    accessibility: ["内部保留原生 input，label 等表单语义由使用方按页面上下文提供。"],
  },
  textarea: {
    markup: TEXTAREA,
    interaction: { eventName: "input", readout: "(event.target as HTMLTextAreaElement).value" },
    summary: "跨框架多行输入内核，保留原生 textarea 编辑行为并同步 value attribute。",
    examples: [
      kernelExample("basic", "多行输入", "保留原生 textarea 的多行编辑与输入法行为。", TEXTAREA),
    ],
    api: [
      stringAttribute("matt-textarea.value", "当前输入值"),
      stringAttribute("matt-textarea.placeholder", "占位文本"),
      numberAttribute("matt-textarea.rows", "可见行数", '"4"'),
      booleanAttribute("matt-textarea.disabled", "禁用输入"),
    ],
    sourceFiles: ["textarea.ts"],
    accessibility: ["内部保留原生 textarea；输入时向外转发 composed input 事件。"],
  },
  checkbox: {
    markup: CHECKBOX,
    interaction: { eventName: "change", readout: "(event.target as HTMLInputElement).checked" },
    summary: "跨框架复选框内核，保留原生 checkbox 语义，checked attribute 是共享状态事实源。",
    examples: [
      kernelExample("basic", "复选框", "checked attribute 是跨框架共享状态事实源。", CHECKBOX),
    ],
    api: [
      booleanAttribute("matt-checkbox.checked", "是否选中"),
      booleanAttribute("matt-checkbox.disabled", "禁用复选框"),
      stringAttribute("matt-checkbox.label", "可见标签；同时作为无显式 aria-label 时的可访问名称"),
    ],
    sourceFiles: ["checkbox.ts"],
    accessibility: ["内部保留原生 checkbox，键盘与屏幕阅读器语义由浏览器提供。"],
  },
  switch: {
    markup: SWITCH,
    interaction: {
      eventName: "change",
      readout: "(event as CustomEvent<{ checked: boolean }>).detail.checked",
    },
    summary: "跨框架开关内核，以 button + role=switch 表达状态，checked attribute 可跨框架读写。",
    examples: [
      kernelExample(
        "basic",
        "开关",
        "button + role=switch，状态通过 checked attribute 表达。",
        SWITCH,
      ),
    ],
    api: [
      booleanAttribute("matt-switch.checked", "是否开启"),
      booleanAttribute("matt-switch.disabled", "禁用开关"),
      stringAttribute("matt-switch.label", "可见标签；同时作为无显式 aria-label 时的可访问名称"),
    ],
    sourceFiles: ["switch.ts"],
    accessibility: [
      '使用原生 button 与 role="switch"，Enter / Space 可切换，状态同步 aria-checked。',
    ],
  },
  toggle: {
    markup: TOGGLE,
    interaction: {
      eventName: "change",
      readout: "(event as CustomEvent<{ pressed: boolean }>).detail.pressed",
    },
    summary: "跨框架切换按钮内核，pressed attribute 是共享状态事实源，并同步 aria-pressed。",
    examples: [
      kernelExample("basic", "切换按钮", "pressed attribute 是跨框架共享状态事实源。", TOGGLE),
    ],
    api: [
      booleanAttribute("matt-toggle.pressed", "是否按下"),
      booleanAttribute("matt-toggle.disabled", "禁用切换按钮"),
    ],
    sourceFiles: ["toggle.ts"],
    accessibility: ["内部保留原生 button，状态同步 aria-pressed。"],
  },
  slider: {
    markup: SLIDER,
    interaction: { eventName: "input", readout: "(event.target as HTMLInputElement).value" },
    summary: "跨框架滑块内核，保留原生 range input 的方向键调节与 value 同步。",
    examples: [kernelExample("basic", "滑块", "内部原生 range input 保留方向键调节能力。", SLIDER)],
    api: [
      numberAttribute("matt-slider.value", "当前值", '"0"'),
      numberAttribute("matt-slider.min", "最小值", '"0"'),
      numberAttribute("matt-slider.max", "最大值", '"100"'),
      numberAttribute("matt-slider.step", "步进", '"1"'),
      stringAttribute("matt-slider.label", "滑块名称", '"滑块"'),
      booleanAttribute("matt-slider.disabled", "禁用滑块"),
    ],
    sourceFiles: ["slider.ts"],
    accessibility: ["内部保留原生 range input，方向键调节与 aria-label 由浏览器/元素共同提供。"],
  },
} satisfies Record<string, KernelComponentDoc>;
