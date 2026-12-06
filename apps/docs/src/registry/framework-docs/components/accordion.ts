/**
 * 共享 Web Components 内核的 Accordion 文档事实源。
 * 公开 markup 使用 SSR-first light DOM 结构，不再使用 Shadow DOM slot 契约。
 */
import type { KernelComponentDoc } from "../types";

interface AccordionItemMarkupOptions {
  id: string;
  value: string;
  title: string;
  content: string;
  subtitle?: string;
  open?: boolean;
  disabled?: boolean;
  icon?: string;
  badge?: string;
}

/** 生成服务端可直接渲染的 trigger/panel 复合结构；aria 关联随示例前缀唯一化 */
const accordionItemMarkup = ({
  id,
  value,
  title,
  content,
  subtitle,
  open = false,
  disabled = false,
  icon,
  badge,
}: AccordionItemMarkupOptions): string => `  <matt-accordion-item value="${value}"${open ? " open" : ""}${disabled ? " disabled" : ""}>
    <button type="button" data-trigger id="${id}-trigger" aria-expanded="${open}" aria-controls="${id}-panel"${disabled ? " disabled" : ""}>
      <span data-label>
        ${icon ? `<span data-icon>${icon}</span>` : ""}
        <span data-text>
          <span data-heading>
            <span data-title>${title}</span>
            ${badge ? `<span data-badge>${badge}</span>` : ""}
          </span>
          ${subtitle ? `<span data-subtitle>${subtitle}</span>` : ""}
        </span>
      </span>
    </button>
    <section data-panel id="${id}-panel" role="region" aria-labelledby="${id}-trigger"${open ? "" : " hidden"}>
      <div data-panel-body>${content}</div>
    </section>
  </matt-accordion-item>`;

const basicItems = (prefix: string, allOpen = false) => [
  accordionItemMarkup({
    id: `${prefix}-one`,
    value: "one",
    title: "如何保证键盘与无障碍一致？",
    subtitle: "单一交互底座策略",
    content: "触发器、aria 关联与方向键漫游由共享内核统一提供。",
    open: true,
  }),
  accordionItemMarkup({
    id: `${prefix}-two`,
    value: "two",
    title: "源码分发会影响升级吗？",
    content: "安装后的源码归项目所有，也可以按包版本整体升级。",
    open: allOpen,
  }),
];

const accordionMarkup = (prefix: string) => `<matt-accordion variant="card">
${basicItems(prefix).join("\n")}
</matt-accordion>`;

const BASIC_ACCORDION = accordionMarkup("preview");
const BASIC_EXAMPLE_ACCORDION = accordionMarkup("basic");

const SEPARATED_ACCORDION = `<matt-accordion variant="separated" indicator="plus">
${[
  accordionItemMarkup({
    id: "separated-edge",
    value: "edge",
    title: "边缘节点自动路由",
    subtitle: "全球 35 个区域低延迟调度",
    content: "根据客户端地理位置自动选择最近节点。",
    badge: "默认开启",
    open: true,
    icon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M13 2 3 14h7l-1 8 10-12h-7l1-8z"/></svg>',
  }),
  accordionItemMarkup({
    id: "separated-sso",
    value: "sso",
    title: "企业单点登录",
    subtitle: "支持 SAML 2.0 身份源",
    content: "管理员可以绑定自定义域名并强制成员通过 SSO 登录。",
  }),
].join("\n")}
</matt-accordion>`;

export const accordionDoc: KernelComponentDoc = {
  markup: BASIC_ACCORDION,
  interaction: {
    eventName: "change",
    readout: "(event as CustomEvent<{ value: string; open: boolean }>).detail",
  },
  summary:
    "跨框架折叠面板内核，使用 SSR-first trigger/panel 结构；支持单开/多开、禁用条目、card/separated 视觉变体、chevron/plus 指示器与方向键漫游。",
  examples: [
    {
      slug: "kernel-basic",
      name: "盒装折叠面板",
      description: "SSR HTML 已包含原生 button、aria 关联与 panel hidden 状态。",
      markup: BASIC_EXAMPLE_ACCORDION,
    },
    {
      slug: "kernel-separated",
      name: "独立分卡与加减指示器",
      description: 'variant="separated" 与 indicator="plus" 呈现独立发丝卡片。',
      markup: SEPARATED_ACCORDION,
    },
    {
      slug: "kernel-multiple",
      name: "多开模式",
      description: "multiple attribute 允许同时展开多个条目。",
      markup: `<matt-accordion multiple variant="card">\n${basicItems("multiple", true).join("\n")}\n</matt-accordion>`,
    },
    {
      slug: "kernel-disabled",
      name: "禁用条目",
      description: "disabled attribute 禁用触发器，方向键导航会跳过该项。",
      markup: `<matt-accordion variant="card">
${accordionItemMarkup({
  id: "disabled-one",
  value: "one",
  title: "可用条目",
  content: "此条目可以正常展开。",
  open: true,
})}
${accordionItemMarkup({
  id: "disabled-two",
  value: "two",
  title: "禁用条目",
  content: "此内容不可通过触发器展开。",
  disabled: true,
})}
</matt-accordion>`,
    },
  ],
  api: [
    {
      name: "matt-accordion.multiple",
      type: "boolean attribute",
      defaultValue: "false",
      description: "允许同时展开多个条目",
    },
    {
      name: "matt-accordion.variant",
      type: '"default" | "card" | "separated" | "divided" | "boxed"',
      defaultValue: '"default"',
      description: "静态视觉变体；divided / boxed 为兼容别名",
    },
    {
      name: "matt-accordion.indicator",
      type: '"chevron" | "plus"',
      defaultValue: '"chevron"',
      description: "右侧展开指示图标形态",
    },
    {
      name: "matt-accordion-item.value",
      type: "string",
      defaultValue: '""',
      description: "条目值，会包含在 change 事件 detail 中",
    },
    {
      name: "matt-accordion-item.open",
      type: "boolean attribute",
      defaultValue: "false",
      description: "条目是否展开；单开模式下由 matt-accordion 协调兄弟项",
    },
    {
      name: "matt-accordion-item.disabled",
      type: "boolean attribute",
      defaultValue: "false",
      description: "禁用条目触发器",
    },
  ],
  sourceFiles: ["accordion.ts", "accordion-item.ts"],
  accessibility: [
    "SSR 结构中的触发器是原生 button，Enter 与 Space 可直接切换展开状态。",
    "每个触发器通过 aria-expanded 与 aria-controls 关联对应 panel；panel 使用 role=region 与 aria-labelledby。",
    "ArrowUp / ArrowDown / Home / End 在触发器之间移动焦点，并跳过 disabled 条目。",
  ],
};
