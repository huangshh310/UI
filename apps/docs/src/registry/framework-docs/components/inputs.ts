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
const NUMBER_INPUT = `<matt-number-input value="8" min="1" max="32" step="1" label="工作线程">
  <button type="button" data-decrement aria-label="减少">−</button>
  <input type="text" inputmode="decimal" value="8" aria-label="工作线程">
  <button type="button" data-increment aria-label="增加">+</button>
</matt-number-input>`;
const NUMBER_INPUT_FILLED = `<matt-number-input variant="filled" value="1280" min="0" max="10000" step="100" label="月度预算">
  <button type="button" data-decrement aria-label="减少">−</button>
  <input type="text" inputmode="decimal" value="1280" aria-label="月度预算">
  <button type="button" data-increment aria-label="增加">+</button>
</matt-number-input>`;
const NUMBER_INPUT_STEPPER = `<matt-number-input variant="stepper" value="16" min="0" max="64" step="4" label="并发上限">
  <input type="text" inputmode="decimal" value="16" aria-label="并发上限">
  <button type="button" data-increment aria-label="增加">▲</button>
  <button type="button" data-decrement aria-label="减少">▼</button>
</matt-number-input>`;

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
  "number-input": {
    markup: NUMBER_INPUT,
    interaction: {
      eventName: "change",
      readout: "(event as CustomEvent<{ value: number }>).detail.value",
    },
    summary:
      "跨框架精密数值步进输入内核，采用 SSR-first Light DOM，支持 default / filled / stepper 变体、三档尺寸、边界自动禁用与键盘步进。",
    examples: [
      kernelExample(
        "basic",
        "默认步进",
        "左右分置减号与加号按钮，支持点击步进、方向键增减与边界自动钳制。",
        NUMBER_INPUT,
      ),
      kernelExample(
        "filled",
        "填充变体",
        '通过 variant="filled" 呈现柔和浅底风格，聚焦时切回主表面色并显示内嵌焦点环。',
        NUMBER_INPUT_FILLED,
      ),
      kernelExample(
        "stepper",
        "右侧堆叠步进",
        '通过 variant="stepper" 将上下步进按钮收拢至右侧，适合高密度表单。',
        NUMBER_INPUT_STEPPER,
      ),
    ],
    api: [
      numberAttribute("matt-number-input.value", "当前数值", '"0"'),
      numberAttribute("matt-number-input.min", "允许的最小值", "-"),
      numberAttribute("matt-number-input.max", "允许的最大值", "-"),
      numberAttribute("matt-number-input.step", "每次步进增量", '"1"'),
      stringAttribute(
        "matt-number-input.variant",
        "外观变体：default | filled | stepper",
        '"default"',
      ),
      stringAttribute("matt-number-input.size", "尺寸：sm | md | lg", '"md"'),
      stringAttribute("matt-number-input.label", "输入框无障碍名称", '"数值"'),
      booleanAttribute("matt-number-input.invalid", "校验错误态并同步 aria-invalid"),
      booleanAttribute("matt-number-input.disabled", "禁用输入与步进按钮"),
    ],
    sourceFiles: ["number-input.ts"],
    accessibility: [
      "保留原生 input 与 button 语义，增减按钮显式声明 aria-label 并在触达边界时自动禁用。",
      "支持 ArrowUp / ArrowDown 按步长调节，以及 Home / End 快速跳转至边界值。",
    ],
  },
} satisfies Record<string, KernelComponentDoc>;
