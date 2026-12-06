/** 非表单基础内核组件的跨框架文档。 */
import type { KernelComponentDoc } from "../types";
import { booleanAttribute, kernelExample, numberAttribute, stringAttribute } from "./api";

const AVATAR = `<matt-avatar name="Ada Lovelace" role="img" aria-label="Ada Lovelace">
  <span data-fallback>AL</span>
</matt-avatar>`;
const BUTTON = `<matt-button>
  <button type="button">保存</button>
</matt-button>`;
const BUTTON_VARIANTS = `<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem;">
  <matt-button><button type="button">Primary</button></matt-button>
  <matt-button variant="secondary"><button type="button">Secondary</button></matt-button>
  <matt-button variant="outline"><button type="button">Outline</button></matt-button>
  <matt-button variant="ghost"><button type="button">Ghost</button></matt-button>
  <matt-button variant="destructive"><button type="button">Destructive</button></matt-button>
  <matt-button variant="link"><button type="button">Link</button></matt-button>
</div>`;
const BUTTON_SIZES = `<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem;">
  <matt-button size="sm"><button type="button">Small</button></matt-button>
  <matt-button size="md"><button type="button">Medium</button></matt-button>
  <matt-button size="lg"><button type="button">Large</button></matt-button>
</div>`;
const BUTTON_RADIUS = `<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem;">
  <matt-button radius="pill"><button type="button">开始使用</button></matt-button>
  <matt-button variant="signal" radius="pill"><button type="button">立即发布</button></matt-button>
  <matt-button variant="outline" radius="pill"><button type="button">查看定价</button></matt-button>
  <matt-button variant="secondary" size="sm" radius="pill"><button type="button">了解更多</button></matt-button>
</div>`;
const BUTTON_LOADING = `<matt-button loading>
  <button type="button">保存中</button>
</matt-button>`;
const METER = `<matt-meter value="65" max="100" label="存储用量" style="--matt-meter-percent: 65%">
  <div role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="65" aria-label="存储用量">
    <div data-fill></div>
  </div>
</matt-meter>`;

export const primitiveDocs = {
  avatar: {
    markup: AVATAR,
    summary: "跨框架头像内核，负责图片加载、姓名缩写回退与 img role / aria-label 同步。",
    examples: [kernelExample("basic", "头像回退", "图片缺失或加载失败时显示姓名缩写。", AVATAR)],
    api: [
      stringAttribute("matt-avatar.name", "用于生成 aria-label 与姓名缩写"),
      stringAttribute("matt-avatar.src", "图片地址；加载成功后隐藏文本回退"),
    ],
    sourceFiles: ["avatar.ts"],
    accessibility: ['头像容器使用 role="img"，name 会同步到 aria-label；图片失败时保留文本回退。'],
  },
  button: {
    markup: BUTTON,
    summary:
      "跨框架按钮内核，直接接管 light DOM 中的原生 button；SSR HTML 在无客户端 JS 时已经具备完整语义与视觉。",
    examples: [
      kernelExample("basic", "按钮", "SSR 结构直接包含原生 button，升级后接管同一节点。", BUTTON),
      kernelExample(
        "variants",
        "视觉变体",
        "七种 variant 与 canonical React 对齐。",
        BUTTON_VARIANTS,
      ),
      kernelExample("sizes", "尺寸", "sm / md / lg 三种文字尺寸。", BUTTON_SIZES),
      kernelExample(
        "radius",
        "胶囊圆角",
        "radius=pill 与 signal/outline/secondary 组合。",
        BUTTON_RADIUS,
      ),
      kernelExample(
        "loading",
        "加载状态",
        "无客户端 JS 时 loading 指示器也已经渲染。",
        BUTTON_LOADING,
      ),
    ],
    api: [
      stringAttribute("matt-button.variant", "视觉变体，与 canonical React 对齐", '"primary"'),
      stringAttribute("matt-button.size", '尺寸："sm" / "md" / "lg" / "icon"', '"md"'),
      stringAttribute("matt-button.radius", '圆角："default" / "pill"', '"default"'),
      booleanAttribute("matt-button.disabled", "禁用内部原生 button"),
      booleanAttribute(
        "matt-button.loading",
        "加载状态；同步 aria-busy / aria-disabled 并阻止重复点击",
      ),
    ],
    sourceFiles: ["button.ts"],
    accessibility: [
      "公开 SSR 结构包含原生 button，无客户端 JS 时也保留 Enter / Space 激活语义。",
      "loading 同步 aria-busy 与 aria-disabled；旋转指示器是纯装饰，并尊重 reduced motion。",
    ],
  },
  meter: {
    markup: METER,
    summary: "跨框架计量内核，把 value/min/max 同步为 meter role 与 aria-value 状态。",
    examples: [
      kernelExample("basic", "计量条", "value 会按 min/max 截断并转换为 aria 值。", METER),
    ],
    api: [
      numberAttribute("matt-meter.value", "当前值", '"0"'),
      numberAttribute("matt-meter.min", "最小值", '"0"'),
      numberAttribute("matt-meter.max", "最大值", '"100"'),
      stringAttribute("matt-meter.label", "计量条名称", '"计量"'),
    ],
    sourceFiles: ["meter.ts"],
    accessibility: [
      '内部 meter 使用 role="meter"，同步 aria-valuemin / aria-valuemax / aria-valuenow。',
    ],
  },
} satisfies Record<string, KernelComponentDoc>;
