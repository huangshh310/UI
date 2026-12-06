/** 折叠、单选与页签类内核组件的跨框架文档。 */
import type { KernelComponentDoc } from "../types";
import { booleanAttribute, kernelExample, stringAttribute } from "./api";

const collapsibleMarkup = (id: string) => `<matt-collapsible>
  <button type="button" data-trigger id="${id}-trigger" aria-expanded="false" aria-controls="${id}-panel">高级选项</button>
  <section data-panel id="${id}-panel" role="region" aria-labelledby="${id}-trigger" hidden>
    <div data-panel-body>高级内容</div>
  </section>
</matt-collapsible>`;
const COLLAPSIBLE = collapsibleMarkup("preview");
const COLLAPSIBLE_EXAMPLE = collapsibleMarkup("example");
const radioMarkup = (value: string, label: string, checked = false, description?: string) => `
  <matt-radio value="${value}"${checked ? " checked" : ""}>
    <label data-option>
      <input type="radio" name="plan" value="${value}"${checked ? " checked" : ""} tabindex="${checked ? 0 : -1}" aria-label="${label}">
      <span data-text>
        <span>${label}</span>
        ${description ? `<span data-description>${description}</span>` : ""}
      </span>
    </label>
  </matt-radio>`;

const radioGroupMarkup = (
  attributes = "",
) => `<matt-radio-group value="pro" label="套餐"${attributes}>
${radioMarkup("free", "免费版")}
${radioMarkup("pro", "专业版", true, "适合独立开发者")}
${radioMarkup("team", "团队版")}
</matt-radio-group>`;
const RADIO_GROUP = radioGroupMarkup();
const tabMarkup = (value: string, label: string, selected = false, badge?: string) => `
    <matt-tab value="${value}"${selected ? " selected" : ""}>
      <button type="button" role="tab" id="${value}-tab" aria-selected="${selected}" aria-controls="${value}-panel" tabindex="${selected ? 0 : -1}">
        <span>${label}</span>${badge ? `<span data-badge>${badge}</span>` : ""}
      </button>
    </matt-tab>`;

const tabPanelMarkup = (value: string, content: string, hidden = true) => `
  <matt-tab-panel value="${value}" id="${value}-panel" role="tabpanel" aria-labelledby="${value}-tab"${hidden ? " hidden" : ""}>${content}</matt-tab-panel>`;

const tabsMarkup = (attributes = "") => `<matt-tabs value="general"${attributes}>
  <matt-tab-list>
${tabMarkup("general", "常规", true, "4")}
${tabMarkup("security", "安全")}
  </matt-tab-list>
${tabPanelMarkup("general", "常规内容", false)}
${tabPanelMarkup("security", "安全内容")}
</matt-tabs>`;
const TABS = tabsMarkup();

export const disclosureNavigationDocs = {
  collapsible: {
    markup: COLLAPSIBLE,
    interaction: {
      eventName: "change",
      readout: "(event as CustomEvent<{ open: boolean }>).detail.open",
    },
    summary:
      "跨框架折叠面板原语，使用 SSR-first trigger/panel 结构；open attribute 是共享状态事实源。",
    examples: [
      kernelExample(
        "basic",
        "折叠面板",
        "SSR HTML 已包含原生 trigger、aria 关联与 panel hidden 状态。",
        COLLAPSIBLE_EXAMPLE,
      ),
    ],
    api: [
      booleanAttribute("matt-collapsible.open", "是否展开"),
      booleanAttribute("matt-collapsible.disabled", "禁用触发器"),
    ],
    sourceFiles: ["collapsible.ts"],
    accessibility: [
      "SSR 结构中的触发器是原生 button，使用 aria-expanded 与 aria-controls 关联面板。",
      "panel 使用 role=region 与 aria-labelledby 回指触发器。",
    ],
  },
  "radio-group": {
    markup: RADIO_GROUP,
    interaction: {
      eventName: "change",
      readout: "(event as CustomEvent<{ value: string }>).detail.value",
    },
    summary:
      "跨框架单选组内核，使用 SSR-first 原生 input[type=radio] 结构；父级统一拥有 value、roving 焦点、方向键选择与 change 事件。",
    examples: [
      kernelExample(
        "basic",
        "单选组",
        "SSR HTML 已包含 role=radio、aria-checked 与 control 指示器结构。",
        RADIO_GROUP,
      ),
      kernelExample(
        "card",
        "卡片选项",
        'variant="card" 为选项提供发丝边框与选中底色。',
        radioGroupMarkup(' variant="card"'),
      ),
      kernelExample(
        "horizontal",
        "水平排列",
        'orientation="horizontal" 适合少量短选项。',
        radioGroupMarkup(' orientation="horizontal" variant="minimal"'),
      ),
    ],
    api: [
      stringAttribute("matt-radio-group.value", "当前选中值"),
      stringAttribute("matt-radio-group.label", "单选组名称", '"单选组"'),
      stringAttribute("matt-radio-group.name", "表单字段名称", '"matt-radio-group"'),
      {
        name: "matt-radio-group.variant",
        type: '"default" | "card" | "minimal"',
        defaultValue: '"default"',
        description: "静态视觉变体",
      },
      {
        name: "matt-radio-group.orientation",
        type: '"vertical" | "horizontal"',
        defaultValue: '"vertical"',
        description: "选项排列方向",
      },
      booleanAttribute("matt-radio-group.disabled", "禁用整组"),
      stringAttribute("matt-radio.value", "候选项值"),
      booleanAttribute("matt-radio.disabled", "禁用候选项"),
    ],
    sourceFiles: ["radio-group.ts", "radio.ts"],
    accessibility: [
      '容器使用 role="radiogroup"，每个选项使用原生 input[type="radio"]。',
      "ArrowUp / ArrowDown / ArrowLeft / ArrowRight / Home / End 移动并选中可用项。",
    ],
  },
  tabs: {
    markup: TABS,
    interaction: {
      eventName: "change",
      readout: "(event as CustomEvent<{ value: string }>).detail.value",
    },
    summary:
      "跨框架页签内核，使用 SSR-first button[role=tab] 与 tabpanel 结构；父级同步 selected/hidden、roving tabindex 与方向键选择。",
    examples: [
      kernelExample(
        "basic",
        "胶囊页签",
        "SSR HTML 已包含 tab/panel aria 关联与 hidden 状态。",
        TABS,
      ),
      kernelExample(
        "line",
        "下划线页签",
        'variant="line" 适合导航型页签。',
        tabsMarkup(' variant="line"'),
      ),
      kernelExample(
        "card",
        "卡片页签",
        'variant="card" 使用高对比选中态。',
        tabsMarkup(' variant="card"'),
      ),
    ],
    api: [
      stringAttribute("matt-tabs.value", "当前页签值"),
      {
        name: "matt-tabs.variant",
        type: '"pill" | "line" | "card" | "enclosed" | "underline"',
        defaultValue: '"pill"',
        description: "静态视觉变体；underline 为 line 的兼容别名",
      },
      {
        name: "matt-tabs.size",
        type: '"sm" | "md" | "lg"',
        defaultValue: '"md"',
        description: "页签触发器尺寸",
      },
      booleanAttribute("matt-tabs.full-width", "页签列表占满可用宽度"),
      stringAttribute("matt-tab.value", "页签值"),
      booleanAttribute("matt-tab.disabled", "禁用页签"),
      stringAttribute("matt-tab-panel.value", "面板对应的页签值"),
    ],
    sourceFiles: ["tabs.ts", "tab.ts", "tab-list.ts", "tab-panel.ts"],
    accessibility: [
      '页签使用 button[role="tab"]，面板使用 role="tabpanel"，父级维护 roving tabindex。',
      "ArrowLeft / ArrowRight / ArrowUp / ArrowDown / Home / End 移动并选中页签。",
    ],
  },
} satisfies Record<string, KernelComponentDoc>;
