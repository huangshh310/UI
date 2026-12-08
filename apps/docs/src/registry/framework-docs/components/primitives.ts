/** 非表单基础内核组件的跨框架文档。 */
import type { KernelComponentDoc } from "../types";
import { booleanAttribute, kernelExample, stringAttribute } from "./api";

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
const INPUT_GROUP = `<matt-input-group>
  <div data-slot="input-group-addon" data-align="inline-start">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
  </div>
  <input data-slot="input-group-control" type="text" placeholder="搜索组件…" aria-label="搜索组件">
</matt-input-group>`;
const INPUT_GROUP_INVALID = `<matt-input-group>
  <input data-slot="input-group-control" type="email" value="not-an-email" aria-invalid="true" aria-label="邮箱地址" style="width: 100%">
</matt-input-group>`;
const BUTTON_GROUP = `<matt-button-group aria-label="文本格式">
  <matt-button variant="outline"><button type="button" aria-label="加粗"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 4h8a4 4 0 0 1 0 8H6zM6 12h9a4 4 0 0 1 0 8H6z"/></svg></button></matt-button>
  <matt-button variant="outline"><button type="button" aria-label="斜体"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M19 4h-9M14 20H5M15 4L9 20"/></svg></button></matt-button>
</matt-button-group>`;
const ITEM = `<matt-item variant="outline" data-variant="outline" data-size="default">
  <div data-slot="item-media" data-variant="icon">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>
  </div>
  <div data-slot="item-content">
    <div data-slot="item-title">设计规范 v3.fig</div>
    <p data-slot="item-description">昨天 14:32 更新 · 2.4 MB</p>
  </div>
</matt-item>`;
const KBD = `<matt-kbd>\u2318K</matt-kbd>`;
const KBD_GROUP = `<matt-kbd-group>
  <matt-kbd>\u2318</matt-kbd>
  <matt-kbd>\u21e7</matt-kbd>
  <matt-kbd>P</matt-kbd>
</matt-kbd-group>`;
export const primitiveDocs = {
  "input-group": {
    markup: INPUT_GROUP,
    summary:
      "跨框架输入组合壳。外壳是唯一画边框与焦点环的节点：焦点/错误状态靠 :has() 从内部控件冒到外壳，纯 CSS 在注册前完整；客户端元素只做附加区点击焦点转交与 svg aria-hidden 补齐。",
    examples: [
      kernelExample(
        "basic",
        "前缀图标搜索",
        "SSR HTML 注册前已具备外壳边框、附加区布局与占位文本样式。",
        INPUT_GROUP,
      ),
      kernelExample(
        "invalid",
        "错误态",
        "控件携带 aria-invalid 时外壳整体转红，光环派生自 destructive。",
        INPUT_GROUP_INVALID,
      ),
    ],
    api: [
      stringAttribute(
        "matt-input-group [data-align]",
        '附加区位置："inline-start" / "inline-end" / "block-start" / "block-end"',
        '"inline-start"',
      ),
    ],
    sourceFiles: ["input-group.ts"],
    accessibility: [
      "附加区图标与文本不为控件命名：input/textarea 必须自带可见标签或 aria-label。",
      "点击附加区空白会把焦点交还输入控件；按钮区域除外。",
    ],
  },
  "button-group": {
    markup: BUTTON_GROUP,
    summary:
      "跨框架按钮拼接组。视觉契约由静态 CSS 表达：相邻子件合并边框、剥掉内侧圆角，matt-button 的内层原生按钮同步剥离；客户端元素只补齐 role=group 与 data-orientation 镜像。",
    examples: [
      kernelExample(
        "basic",
        "图标按钮组",
        "SSR HTML 注册前已完成接缝合并，焦点子件 focus-within 抬升 z-index 保焦点环完整。",
        BUTTON_GROUP,
      ),
    ],
    api: [
      stringAttribute(
        "matt-button-group.orientation",
        '拼接方向："horizontal" / "vertical"',
        '"horizontal"',
      ),
    ],
    sourceFiles: ["button-group.ts"],
    accessibility: [
      "自动补齐 role=group；组内控件没有公共名称时应以 aria-label 命名分组。",
      "拼接只影响视觉，每个子件仍是独立可聚焦控件。",
    ],
  },
  item: {
    markup: ITEM,
    summary:
      "跨框架列表行内核。视觉契约由静态 CSS 与 host attribute 表达（variant/size），行内分区用 data-slot 标记的普通元素承载；客户端元素只做 data-* 镜像，行与组语义中性。",
    examples: [
      kernelExample("basic", "描边行", "SSR HTML 注册前已具备行布局、媒体盒尺寸与截断描述。", ITEM),
    ],
    api: [
      stringAttribute(
        "matt-item.variant",
        '表面形态："default" / "outline" / "muted"',
        '"default"',
      ),
      stringAttribute("matt-item.size", '尺寸规格："default" / "sm"', '"default"'),
    ],
    sourceFiles: ["item.ts"],
    accessibility: [
      "行与组语义中性：真实列表场景由作者在组上声明 role=list、行上声明 role=listitem；可点击行应渲染为 a/button。",
      "行内分区（item-media/item-content/item-actions/item-header/item-footer）以 data-slot 标记的普通元素表达。",
    ],
  },
  kbd: {
    markup: KBD_GROUP,
    summary:
      "跨框架键帽芯片内核。视觉契约完全由静态 CSS 表达：底部 inset 深色边线叠出键帽厚度，顶部高光保持边缘清晰；客户端元素只补齐 svg 图标的 aria-hidden。",
    examples: [
      kernelExample("basic", "单键提示", "SSR HTML 注册前已具备键帽质感。", KBD),
      kernelExample(
        "group",
        "组合键分组",
        "matt-kbd-group 把组合快捷键的多个键帽排成一组。",
        KBD_GROUP,
      ),
    ],
    api: [stringAttribute("matt-kbd", "键帽文本：按键名称或组合键符号；无 attribute 配置")],
    sourceFiles: ["kbd.ts"],
    accessibility: [
      "纯图标键帽在键帽内用图标 aria-hidden 加 sr-only 文本提供按键名称；已显式命名的 svg 内核不会抹掉。",
      "快捷键提示不绑定行为；所在控件应通过 aria-keyshortcuts 声明实际快捷键。",
    ],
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
} satisfies Record<string, KernelComponentDoc>;
