/** 浮层、菜单与选择类内核组件的跨框架文档。 */
import type { KernelComponentDoc } from "../types";
import { booleanAttribute, kernelExample, stringAttribute } from "./api";

const DIALOG = `<matt-dialog label="项目设置">
  <button type="button" data-trigger aria-haspopup="dialog" aria-expanded="false" aria-controls="settings-dialog">打开设置</button>
  <dialog data-dialog id="settings-dialog" aria-label="项目设置">
    <div data-dialog-header>
      <h2 data-dialog-title>项目设置</h2>
      <button type="button" data-close aria-label="关闭对话框">×</button>
    </div>
    <div data-dialog-body><p>设置内容</p></div>
  </dialog>
</matt-dialog>`;
const POPOVER = `<matt-popover label="更多操作">
  <button type="button" data-trigger aria-haspopup="dialog" aria-expanded="false" aria-controls="more-popup">更多</button>
  <div data-popup role="dialog" id="more-popup" aria-label="更多操作" hidden>
    <p data-popup-title>更多操作</p>
    <p data-popup-description>复制链接或查看项目活动。</p>
    <button type="button">复制链接</button>
  </div>
</matt-popover>`;
const MENU = `<matt-menu label="项目操作">
  <button type="button" data-trigger aria-haspopup="menu" aria-expanded="false" aria-controls="project-menu">操作</button>
  <div data-popup role="menu" id="project-menu" aria-label="项目操作" hidden>
    <matt-menu-item value="rename" role="menuitem" tabindex="-1">重命名</matt-menu-item>
    <matt-menu-item value="copy" role="menuitem" tabindex="-1">复制链接</matt-menu-item>
    <matt-menu-item value="archive" role="menuitem" tabindex="-1" disabled>归档</matt-menu-item>
  </div>
</matt-menu>`;
const SELECT = `<matt-select label="套餐" value="free" placeholder="选择套餐">
  <button type="button" data-trigger aria-haspopup="listbox" aria-expanded="false" aria-controls="plan-listbox" aria-label="套餐">
    <span data-value>免费版</span><span data-icon aria-hidden="true">⌄</span>
  </button>
  <div data-popup role="listbox" id="plan-listbox" aria-label="套餐" hidden>
    <matt-option value="free" role="option" aria-selected="true" tabindex="-1">免费版</matt-option>
    <matt-option value="pro" role="option" aria-selected="false" tabindex="-1">专业版</matt-option>
    <matt-option value="team" role="option" aria-selected="false" aria-disabled="true" tabindex="-1" disabled>团队版</matt-option>
  </div>
</matt-select>`;
const CASCADER = `<matt-cascader label="属性" name="attr" placeholder="请选择…">
  <button data-trigger type="button" role="combobox" aria-expanded="false" aria-label="属性">请选择…</button>
  <div data-popup hidden>
    <input data-input type="text" placeholder="搜索…" aria-label="搜索属性">
    <nav data-breadcrumb hidden aria-label="面包屑"></nav>
    <div data-listbox role="listbox" aria-label="属性">
      <matt-cascader-option value="record-id" label="记录 ID">记录 ID</matt-cascader-option>
      <matt-cascader-option value="person" label="人员">人员</matt-cascader-option>
      <matt-cascader-option value="person.name" label="姓名" parent="person" hidden>姓名</matt-cascader-option>
      <matt-cascader-option value="person.email" label="邮箱" parent="person" hidden>邮箱</matt-cascader-option>
      <matt-cascader-option value="version" label="版本">版本</matt-cascader-option>
    </div>
  </div>
</matt-cascader>`;
const COMBOBOX = `<matt-combobox label="技术栈" placeholder="搜索技术">
  <input data-input role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="tech-listbox" aria-label="技术栈" placeholder="搜索技术">
  <div data-popup role="listbox" id="tech-listbox" aria-label="技术栈" hidden>
    <matt-option id="tech-next" value="next" role="option" aria-selected="false">Next.js</matt-option>
    <matt-option id="tech-vite" value="vite" role="option" aria-selected="false">Vite</matt-option>
    <matt-option id="tech-vitest" value="vitest" role="option" aria-selected="false">Vitest</matt-option>
    <div data-empty hidden>没有匹配项</div>
  </div>
</matt-combobox>`;

export const overlayDocs = {
  dialog: {
    markup: DIALOG,
    interaction: {
      eventName: "change",
      readout: "(event as CustomEvent<{ open: boolean }>).detail.open",
    },
    summary:
      "跨框架模态对话框内核，使用 SSR-first trigger 与原生 dialog；保留顶层渲染、焦点约束与 Escape 关闭。",
    examples: [
      kernelExample(
        "basic",
        "模态对话框",
        "SSR HTML 已包含 data-trigger 与原生 dialog；Escape 关闭后同步 open。",
        DIALOG,
      ),
    ],
    api: [
      booleanAttribute("matt-dialog.open", "是否打开"),
      stringAttribute("matt-dialog.label", "对话框 accessible name", '"对话框"'),
    ],
    sourceFiles: ["dialog.ts"],
    accessibility: ["内部优先使用原生 dialog；Escape 关闭后会同步移除 open attribute。"],
  },
  popover: {
    markup: POPOVER,
    interaction: {
      eventName: "change",
      readout: "(event as CustomEvent<{ open: boolean }>).detail.open",
    },
    summary:
      "跨框架非模态浮层内核，使用 SSR-first trigger/popup 结构；负责定位、Escape 与外部点击关闭。",
    examples: [
      kernelExample(
        "basic",
        "浮层",
        "SSR HTML 已包含 data-trigger/data-popup；Escape 与外部点击关闭。",
        POPOVER,
      ),
    ],
    api: [
      booleanAttribute("matt-popover.open", "是否打开"),
      stringAttribute("matt-popover.label", "浮层 accessible name", '"浮层"'),
    ],
    sourceFiles: ["popover.ts"],
    accessibility: ['popup 使用 role="dialog"；Escape 或外部点击会关闭并同步 open attribute。'],
  },
  menu: {
    markup: MENU,
    interaction: {
      eventName: "select",
      readout: "(event as CustomEvent<{ value: string }>).detail.value",
    },
    summary:
      "跨框架动作菜单内核，使用 SSR-first trigger/popup/menuitem；提供键盘漫游、typeahead 与 select 事件。",
    examples: [
      kernelExample(
        "basic",
        "动作菜单",
        "SSR HTML 已包含 data-trigger/data-popup/menuitem；激活后派发 select 并关闭。",
        MENU,
      ),
    ],
    api: [
      booleanAttribute("matt-menu.open", "是否打开"),
      stringAttribute("matt-menu.label", "菜单 accessible name", '"菜单"'),
      stringAttribute("matt-menu-item.value", "菜单项值"),
      booleanAttribute("matt-menu-item.disabled", "禁用菜单项"),
    ],
    sourceFiles: ["menu.ts", "menu-item.ts", "select-options.ts"],
    accessibility: [
      'popup 使用 role="menu"，菜单项使用 role="menuitem"。',
      "方向键、Home/End 与 typeahead 移动高亮；Enter/Space 激活，Escape 关闭并聚焦触发器。",
    ],
  },
  select: {
    markup: SELECT,
    interaction: {
      eventName: "change",
      readout: "(event as CustomEvent<{ value: string }>).detail.value",
    },
    summary:
      "跨框架单选选择器内核，使用 SSR-first trigger/listbox/option；提供键盘漫游、typeahead 与 value 同步。",
    examples: [kernelExample("basic", "选择器", "listbox 选项与 value attribute 同步。", SELECT)],
    api: [
      stringAttribute("matt-select.value", "当前选中值"),
      stringAttribute("matt-select.label", "选择器 accessible name", '"选择"'),
      stringAttribute("matt-select.placeholder", "未选择时的占位文本", '"选择…"'),
      booleanAttribute("matt-select.open", "列表是否打开"),
      booleanAttribute("matt-select.disabled", "禁用选择器"),
      stringAttribute("matt-option.value", "选项值"),
      booleanAttribute("matt-option.disabled", "禁用选项"),
    ],
    sourceFiles: ["select.ts", "select-options.ts", "option.ts"],
    accessibility: [
      '触发器使用 aria-haspopup="listbox" 与 aria-expanded；popup 使用 role="listbox"。',
      "方向键、Home/End 与 typeahead 移动高亮；Enter/Space 选择，Escape 关闭并聚焦触发器。",
    ],
  },
  cascader: {
    markup: CASCADER,
    interaction: {
      eventName: "change",
      readout: "(event as CustomEvent<{ value: string }>).detail.value",
    },
    summary:
      "跨框架级联选择内核（drill 单选）：扁平行以 parent 指针声明层级，点击分支逐层下钻，面包屑返回，搜索过滤当前层级。多选级联、多列/树模式与异步加载为 React canonical 专属。",
    examples: [
      kernelExample("basic", "级联选择", "点击分支行下钻，点击叶子提交并回显完整路径。", CASCADER),
    ],
    api: [
      stringAttribute("matt-cascader.value", "当前选中叶子值"),
      stringAttribute("matt-cascader.label", "触发器 accessible name", '"级联选择"'),
      stringAttribute("matt-cascader.placeholder", "空值占位文本", '"请选择…"'),
      booleanAttribute("matt-cascader.open", "弹层是否打开"),
      booleanAttribute("matt-cascader.disabled", "禁用级联选择"),
      stringAttribute("matt-cascader-option.value", "行值"),
      stringAttribute("matt-cascader-option.label", "行显示文本"),
      stringAttribute("matt-cascader-option.parent", "父行 value；缺省为根层"),
      booleanAttribute("matt-cascader-option.disabled", "禁用行"),
    ],
    sourceFiles: ["cascader.ts", "cascader-option.ts"],
    accessibility: [
      '触发器使用 role="combobox" 与 aria-expanded；输入框以 aria-activedescendant 指示高亮行。',
      "方向键移动高亮，ArrowRight 下钻分支（RTL 镜像为 ArrowLeft），Backspace 退回父层，Enter 提交，Escape 关闭并聚焦触发器。",
    ],
  },
  combobox: {
    markup: COMBOBOX,
    interaction: {
      eventName: "change",
      readout: "(event as CustomEvent<{ value: string }>).detail.value",
    },
    summary:
      "跨框架组合框内核，使用 SSR-first input/listbox/option；输入过滤选项并以 aria-activedescendant 保持焦点稳定。",
    examples: [kernelExample("basic", "组合框", "输入过滤选项，焦点稳定留在输入框。", COMBOBOX)],
    api: [
      stringAttribute("matt-combobox.value", "当前选中值"),
      stringAttribute("matt-combobox.label", "组合框 accessible name", '"组合框"'),
      stringAttribute("matt-combobox.placeholder", "输入占位文本", '"搜索…"'),
      booleanAttribute("matt-combobox.open", "列表是否打开"),
      booleanAttribute("matt-combobox.disabled", "禁用组合框"),
      stringAttribute("matt-option.value", "选项值"),
      booleanAttribute("matt-option.disabled", "禁用选项"),
    ],
    sourceFiles: ["combobox.ts", "select-options.ts", "option.ts"],
    accessibility: [
      '输入框使用 role="combobox"、aria-autocomplete="list" 与 aria-activedescendant。',
      "方向键移动高亮，Enter 选择，Escape 关闭；焦点不离开输入框。",
    ],
  },
} satisfies Record<string, KernelComponentDoc>;
