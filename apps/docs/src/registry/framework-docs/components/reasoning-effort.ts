/** ReasoningEffort 跨框架共享内核文档（Vue / Svelte / Solid / Angular / Web）。 */
import type { KernelComponentDoc } from "../types";
import { booleanAttribute, kernelExample, stringAttribute } from "./api";

const DIAL = `<matt-reasoning-effort variant="dial" value="high"></matt-reasoning-effort>`;
const SPECTRUM = `<matt-reasoning-effort variant="spectrum" value="medium"></matt-reasoning-effort>`;
const ORBIT = `<matt-reasoning-effort variant="orbit" value="high"></matt-reasoning-effort>`;
const RACK = `<matt-reasoning-effort variant="rack" value="medium"></matt-reasoning-effort>`;
const MATRIX = `<matt-reasoning-effort variant="matrix" value="high"></matt-reasoning-effort>`;
const STEPPED = `<matt-reasoning-effort variant="stepped" value="medium" model-label="4.7"></matt-reasoning-effort>`;
const SSR_SEGMENTED = `<matt-reasoning-effort variant="segmented" value="medium">
  <fieldset data-slot="reasoning-effort" aria-label="推理深度">
    <div data-part="segmented-track">
      <button type="button" data-option="low" aria-pressed="false">快速</button>
      <button type="button" data-option="medium" aria-pressed="true">均衡</button>
      <button type="button" data-option="high" aria-pressed="false">深度</button>
      <button type="button" data-option="max" aria-pressed="false">极致</button>
    </div>
  </fieldset>
</matt-reasoning-effort>`;

export const reasoningEffortDoc: KernelComponentDoc = {
  summary:
    "基于 @matt-ui/web-components 的 SSR-first 跨框架推理深度选择器内核，原生支持精密旋钮（dial）、共振频谱（spectrum）、星轨跃迁（orbit）、航空拨片（rack）、点阵脉冲（matrix）等全部 11 种形态，无 Shadow DOM 且通过统一 change 事件与 value attribute 同步状态。",
  markup: DIAL,
  interaction: {
    eventName: "change",
    readout: "(event as CustomEvent<{ value: string }>).detail.value",
  },
  sourceFiles: [
    "reasoning-effort.ts",
    "reasoning-effort-motion.ts",
    "reasoning-effort-painters.ts",
    "reasoning-effort-data.ts",
    "reasoning-effort-sync.ts",
  ],
  api: [
    stringAttribute(
      "matt-reasoning-effort.value",
      '当前推理深度档位："low" | "medium" | "high" | "max"',
      '"medium"',
    ),
    stringAttribute(
      "matt-reasoning-effort.variant",
      '展示形态："stepped" | "segmented" | "popover" | "icon" | "budget" | "cards" | "dial" | "spectrum" | "orbit" | "rack" | "matrix"',
      '"segmented"',
    ),
    stringAttribute("matt-reasoning-effort.model-label", "stepped 形态肩峰模型版本号前缀", '"4.7"'),
    stringAttribute("matt-reasoning-effort.budget-label", "budget 形态卡片标题", '"思考预算"'),
    booleanAttribute("matt-reasoning-effort.show-meta", "在紧凑形态中显示预计耗时"),
    booleanAttribute("matt-reasoning-effort.disabled", "禁用档位切换"),
    stringAttribute("matt-reasoning-effort.label", "fieldset 可访问名称", '"推理深度"'),
  ],
  examples: [
    kernelExample("dial", "精密旋钮（dial）", "支持圆周指针拖拽、直点刻度与方向键控制。", DIAL),
    kernelExample(
      "spectrum",
      "共振频谱（spectrum）",
      "四段谐波能量柱逐级点亮并同步读数。",
      SPECTRUM,
    ),
    kernelExample("orbit", "星轨跃迁（orbit）", "四层同心能级星轨随思考深度跃迁外扩。", ORBIT),
    kernelExample("rack", "航空拨片排（rack）", "累进式机械拨片开关排，顶部 LED 逐级点亮。", RACK),
    kernelExample("matrix", "点阵脉冲屏（matrix）", "LED 点阵阶梯波形与工业风单宽读数条。", MATRIX),
    kernelExample(
      "stepped-and-ssr",
      "步进滑块与 SSR-first 分段胶囊",
      "支持空宿主直接声明，也支持服务端直出 light DOM 后零重建原位接管。",
      `${STEPPED}\n<div style="height:16px"></div>\n${SSR_SEGMENTED}`,
    ),
  ],
  accessibility: [
    'dial、stepped 与 budget 内置原生 <input type="range">，完整支持方向键、Home / End 与读屏器播报。',
    "其余形态均使用原生 <fieldset> 与 <button aria-pressed>，支持 Tab 导航与 Enter / Space 激活。",
    "popover 形态通过 OverlayController 处理外部点击与 Escape 关闭，并同步 aria-expanded。",
    "静态样式遵循 prefers-reduced-motion: reduce 与宿主浅色/深色 --ui-* Token。",
  ],
};
