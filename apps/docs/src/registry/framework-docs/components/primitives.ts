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

const ICON_TILE = `<matt-icon-tile variant="outline">
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/></svg>
</matt-icon-tile>`;
const ICON_TILE_VARIANTS = `<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem;">
  <matt-icon-tile variant="outline"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/></svg></matt-icon-tile>
  <matt-icon-tile variant="elevated"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/></svg></matt-icon-tile>
  <matt-icon-tile variant="soft"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/></svg></matt-icon-tile>
  <matt-icon-tile variant="solid"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/></svg></matt-icon-tile>
  <matt-icon-tile variant="frame"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/></svg></matt-icon-tile>
</div>`;
const FILE_TYPE = `<matt-file-type type="pdf" variant="outline" data-type="pdf" data-category="document" data-variant="outline" role="img" aria-label="PDF file">
  <svg data-file-type-icon viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <path data-part="page" vector-effect="non-scaling-stroke" d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h7.586a2 2 0 0 1 1.414.586l4.414 4.414A2 2 0 0 1 20 8.414V20a2 2 0 0 1-2 2Z"/>
    <path data-part="fold" vector-effect="non-scaling-stroke" d="M14 2v5a1 1 0 0 0 1 1h5"/>
  </svg>
  <span data-part="label" style="--file-type-chars: 3"><span>PDF</span></span>
</matt-file-type>`;
const FILE_TYPE_VARIANTS = `<div style="display: flex; flex-wrap: wrap; align-items: flex-end; gap: 0.75rem;">
  <matt-file-type type="pdf" variant="outline" data-type="pdf" data-variant="outline" role="img" aria-label="PDF file"><svg data-file-type-icon viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path data-part="page" vector-effect="non-scaling-stroke" d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h7.586a2 2 0 0 1 1.414.586l4.414 4.414A2 2 0 0 1 20 8.414V20a2 2 0 0 1-2 2Z"/><path data-part="fold" vector-effect="non-scaling-stroke" d="M14 2v5a1 1 0 0 0 1 1h5"/></svg><span data-part="label" style="--file-type-chars: 3"><span>PDF</span></span></matt-file-type>
  <matt-file-type type="pdf" variant="solid" data-type="pdf" data-variant="solid" role="img" aria-label="PDF file"><svg data-file-type-icon viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path data-part="page" vector-effect="non-scaling-stroke" d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h7.586a2 2 0 0 1 1.414.586l4.414 4.414A2 2 0 0 1 20 8.414V20a2 2 0 0 1-2 2Z"/><path data-part="flap" d="M13.586 2a2 2 0 0 1 1.414.586l4.414 4.414A2 2 0 0 1 20 8.414V8h-5a1 1 0 0 1-1-1V2Z"/><path data-part="fold" vector-effect="non-scaling-stroke" d="M14 2v5a1 1 0 0 0 1 1h5"/></svg><span data-part="label" style="--file-type-chars: 3"><span>PDF</span></span></matt-file-type>
  <matt-file-type type="pdf" variant="light" data-type="pdf" data-variant="light" role="img" aria-label="PDF file"><svg data-file-type-icon viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path data-part="page" vector-effect="non-scaling-stroke" d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h7.586a2 2 0 0 1 1.414.586l4.414 4.414A2 2 0 0 1 20 8.414V20a2 2 0 0 1-2 2Z"/><path data-part="fold" vector-effect="non-scaling-stroke" d="M14 2v5a1 1 0 0 0 1 1h5"/></svg><span data-part="label" style="--file-type-chars: 3"><span>PDF</span></span></matt-file-type>
  <matt-file-type type="pdf" variant="mono" data-type="pdf" data-variant="mono" role="img" aria-label="PDF file"><svg data-file-type-icon viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path data-part="page" vector-effect="non-scaling-stroke" d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h7.586a2 2 0 0 1 1.414.586l4.414 4.414A2 2 0 0 1 20 8.414V20a2 2 0 0 1-2 2Z"/><path data-part="fold" vector-effect="non-scaling-stroke" d="M14 2v5a1 1 0 0 0 1 1h5"/></svg><span data-part="label" style="--file-type-chars: 3"><span>PDF</span></span></matt-file-type>
</div>`;

export const primitiveDocs = {
  "file-type": {
    markup: FILE_TYPE,
    summary:
      "跨框架文件类型图标内核。类型色由静态 CSS 按 data-type attribute 上色（随包分发的 file-type-colors.css 从共享数据表生成），客户端元素负责解析 type、生成页面 SVG 与扩展名标签，并同步 role/aria 名称。",
    examples: [
      kernelExample(
        "basic",
        "文件类型",
        "SSR 结构包含完整页面与标签徽章，注册前已按类型色渲染。",
        FILE_TYPE,
      ),
      kernelExample(
        "variants",
        "四种形态",
        "outline / solid / light / mono 与 canonical React 对齐。",
        FILE_TYPE_VARIANTS,
      ),
    ],
    api: [
      stringAttribute(
        "matt-file-type.type",
        '扩展名（"pdf"）或家族（"image"、"folder"）；文件名解析用内核导出的 getFileType',
      ),
      stringAttribute(
        "matt-file-type.variant",
        '形态："outline" / "solid" / "light" / "mono"',
        '"outline"',
      ),
      stringAttribute(
        "matt-file-type.size",
        '尺寸："mini" / "xs" / "sm" / "default" / "lg" / "xl"',
        '"default"',
      ),
      stringAttribute("matt-file-type.label", "覆盖扩展名标签（版本标记等）；空串隐藏标签"),
      booleanAttribute("matt-file-type.glyph", "显示家族字形而不是标签"),
    ],
    sourceFiles: [
      "file-type.ts",
      "file-type-resolve.ts",
      "file-type.data.ts",
      "file-type-glyphs-data.ts",
    ],
    accessibility: [
      '元素使用 role="img" 并同步 aria-label；自定义字符串标签会并入名称（"V3, DOCX file"）。',
      "元素自身不可聚焦、无键盘行为；需要操作时由外层 button 或 a 包装并提供可访问名称。",
    ],
  },
  "icon-tile": {
    markup: ICON_TILE,
    summary:
      "跨框架图标贴片内核。视觉契约完全由静态 CSS 与 host attribute 表达（variant/size/radius），客户端元素只做 data-* 镜像与 svg aria-hidden 补齐。",
    examples: [
      kernelExample(
        "basic",
        "图标贴片",
        "SSR HTML 在无客户端 JS 时已经具备完整盒体尺寸与描边。",
        ICON_TILE,
      ),
      kernelExample(
        "variants",
        "五种表面形态",
        "outline / elevated / soft / solid / frame；soft 的填充与描边派生自 currentColor。",
        ICON_TILE_VARIANTS,
      ),
    ],
    api: [
      stringAttribute(
        "matt-icon-tile.variant",
        '形态："outline" / "elevated" / "soft" / "solid" / "frame"',
        '"outline"',
      ),
      stringAttribute(
        "matt-icon-tile.size",
        '尺寸："xs" / "sm" / "default" / "lg" / "xl"',
        '"default"',
      ),
      stringAttribute("matt-icon-tile.radius", '圆角："default" / "full"', '"default"'),
    ],
    sourceFiles: ["icon-tile.ts"],
    accessibility: [
      "light DOM 中的 svg 会被补齐 aria-hidden；贴片是装饰容器，可访问名称由包装元素提供。",
    ],
  },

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
