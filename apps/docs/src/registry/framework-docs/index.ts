/**
 * 按框架生成共享内核文档。
 * SSR 结构保持一致，但事件绑定、模板语法与 JSX void elements 必须按框架真实生成。
 */
import {
  hasWebComponentKernel,
  isUxWebComponentSlug,
  type FrameworkId,
  type WebComponentKernelSlug,
} from "../framework-support";
import { KERNEL_COMPONENT_DOCS } from "./components";
import { UX_KERNEL_DOCS } from "./ux";
import type {
  FrameworkDoc,
  KernelComponentDoc,
  KernelFrameworkId,
  KernelInteraction,
} from "./types";

export const KERNEL_PACKAGE = "@matt-ui/web-components";

const ENTRY_PATHS: Record<KernelFrameworkId, string> = {
  vue: "@matt-ui/web-components/vue",
  svelte: "@matt-ui/web-components/svelte",
  solid: "@matt-ui/web-components/solid",
  angular: "@matt-ui/web-components/angular",
  web: "@matt-ui/web-components",
};

const BROWSER_REGISTRATION_NOTE =
  "浏览器中导入入口即注册元素；SSR/Node 模块图会安全跳过注册，不需要额外初始化。";
const STYLES_NOTE =
  "完整 SSR 与视觉 parity 需要把 @matt-ui/web-components/styles.css 加入全局样式；样式消费宿主已有的 --ui-* Token。";

const setupNotes = (framework: KernelFrameworkId): string[] => {
  if (framework === "vue") {
    return [
      BROWSER_REGISTRATION_NOTE,
      STYLES_NOTE,
      "Vue/Vite 需要在 compilerOptions.isCustomElement 中匹配 /^matt-/，避免把元素当作组件解析。",
    ];
  }
  if (framework === "angular") {
    return [
      BROWSER_REGISTRATION_NOTE,
      "把 node_modules/@matt-ui/web-components/dist/styles.css 加入 angular.json 的 styles；样式消费宿主已有的 --ui-* Token。",
      "使用这些元素的 Angular 组件模块需要加入 CUSTOM_ELEMENTS_SCHEMA。",
    ];
  }
  return [BROWSER_REGISTRATION_NOTE, STYLES_NOTE];
};

const indent = (markup: string, spaces = 2): string =>
  markup
    .split("\n")
    .map((line) => `${" ".repeat(spaces)}${line}`)
    .join("\n");

const capitalize = (value: string) => `${value.slice(0, 1).toUpperCase()}${value.slice(1)}`;
const handlerName = (interaction: KernelInteraction) => `on${capitalize(interaction.eventName)}`;

const handlerDeclaration = (interaction: KernelInteraction): string => {
  const name = handlerName(interaction);
  return `const ${name} = (event: Event) => {
  console.log(${interaction.readout});
};`;
};

const angularHandler = (interaction: KernelInteraction): string => {
  const name = handlerName(interaction);
  return `  ${name}(event: Event) {
    console.log(${interaction.readout});
  }`;
};

const bindFirstHost = (markup: string, binding: string): string =>
  markup.replace(/<matt-[\w-]+/, (tag) => `${tag} ${binding}`);

/** Solid/JSX 不是 HTML parser：input/img 等 void elements 必须显式自闭合 */
const solidMarkup = (markup: string): string =>
  markup.replace(/<(input|img|br|hr)(\s[^<>]*?)?>/g, (tag, element, attributes = "") => {
    if (tag.trimEnd().endsWith("/>")) return tag;
    return `<${element}${attributes} />`;
  });

const templateMarkup = (
  framework: KernelFrameworkId,
  markup: string,
  interaction?: KernelInteraction,
): string => {
  if (!interaction) return framework === "solid" ? solidMarkup(markup) : markup;
  const name = handlerName(interaction);
  const bindings: Record<KernelFrameworkId, string> = {
    vue: `@${interaction.eventName}="${name}"`,
    svelte: `on${interaction.eventName.toLowerCase()}={${name}}`,
    solid: `on${capitalize(interaction.eventName)}={${name}}`,
    angular: `(${interaction.eventName})="${name}($event)"`,
    web: "",
  };
  const bound = framework === "web" ? markup : bindFirstHost(markup, bindings[framework]);
  return framework === "solid" ? solidMarkup(bound) : bound;
};

const webUsage = (markup: string, interaction?: KernelInteraction): string => {
  const name = interaction ? handlerName(interaction) : "";
  const host = markup.match(/<matt-[\w-]+/)?.[0].slice(1);
  const wiring = interaction
    ? `\n${handlerDeclaration(interaction)}
document.querySelector("${host}")?.addEventListener("${interaction.eventName}", ${name});\n`
    : "";
  return `<script type="module">
  import "${ENTRY_PATHS.web}";
  import "@matt-ui/web-components/styles.css";
${wiring}</script>

${markup}`;
};

const vueUsage = (
  markup: string,
  interaction?: KernelInteraction,
): string => `<script setup lang="ts">
import "${ENTRY_PATHS.vue}";
import "@matt-ui/web-components/styles.css";
${interaction ? `\n${handlerDeclaration(interaction)}` : ""}
</script>

<template>
${indent(markup)}
</template>`;

const svelteUsage = (markup: string, interaction?: KernelInteraction): string => `<script lang="ts">
  import "${ENTRY_PATHS.svelte}";
  import "@matt-ui/web-components/styles.css";
${interaction ? `\n${handlerDeclaration(interaction)}` : ""}
</script>

${markup}`;

const solidUsage = (
  markup: string,
  interaction?: KernelInteraction,
): string => `import "${ENTRY_PATHS.solid}";
import "@matt-ui/web-components/styles.css";
${interaction ? `\n${handlerDeclaration(interaction)}\n` : ""}
export const App = () => (
${indent(markup)}
);`;

const angularUsage = (markup: string, interaction?: KernelInteraction): string => {
  const handler = interaction ? `\n${angularHandler(interaction)}\n` : "";
  return `import { Component, CUSTOM_ELEMENTS_SCHEMA } from "@angular/core";
import "${ENTRY_PATHS.angular}";

@Component({
  selector: "app-root",
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: \`
${indent(markup, 4)}
  \`,
})
export class AppComponent {${handler}}`;
};

const usageFor = (
  framework: KernelFrameworkId,
  kernel: { markup: string; interaction?: KernelInteraction },
): string => {
  const markup = templateMarkup(framework, kernel.markup, kernel.interaction);
  if (framework === "vue") return vueUsage(markup, kernel.interaction);
  if (framework === "svelte") return svelteUsage(markup, kernel.interaction);
  if (framework === "solid") return solidUsage(markup, kernel.interaction);
  if (framework === "angular") return angularUsage(markup, kernel.interaction);
  return webUsage(markup, kernel.interaction);
};

const UX_KERNEL_SHARED_API = [
  {
    name: "theme",
    type: '"light" | "dark"',
    defaultValue: "-",
    description: "局部覆盖浅色或深色主题；省略时跟随宿主文档主题。",
  },
  {
    name: "reduced-motion",
    type: "boolean",
    defaultValue: "false",
    description: "存在该属性时强制启用减少动态效果模式；默认跟随系统偏好。",
  },
  {
    name: "fit",
    type: "boolean",
    defaultValue: "false",
    description: "按宿主容器尺寸等比自适应缩放，避免在窄容器中溢出。",
  },
];

const UX_KERNEL_ACCESSIBILITY = [
  "与 canonical React 版本共享完全一致的 DOM 语义标签、ARIA 属性与键盘交互。",
  "响应 prefers-reduced-motion: reduce 与 reduced-motion 属性，动态效果立即收敛。",
  "卸载时在 disconnectedCallback 中自动清理所有全局事件监听、定时器与 Observer。",
];

const buildUxKernelDoc = (slug: string): KernelComponentDoc => {
  const tag = `matt-${slug}`;
  return {
    summary: `基于 @matt-ui/web-components 的跨框架共享自定义元素 <${tag}>，与 canonical React 版本共用相同的结构、Token 与交互行为，原生支持 Web、Vue、Svelte、Solid、Angular 与 React。`,
    markup: `<${tag}></${tag}>`,
    sourceFiles: ["ux-element.ts", "ux-runtime.ts"],
    api: [
      {
        name: tag,
        type: "HTMLElement",
        defaultValue: "-",
        description: "自定义元素标签名；导入对应框架适配入口后在浏览器自动注册。",
      },
      ...UX_KERNEL_SHARED_API,
    ],
    examples: [
      {
        slug: `${slug}-web-basic`,
        name: "默认用法",
        description: `直接渲染 <${tag}> 自定义元素，自动继承宿主文档的浅色/深色主题。`,
        markup: `<${tag}></${tag}>`,
      },
      {
        slug: `${slug}-web-dark`,
        name: "局部深色主题",
        description: '通过 theme="dark" 在局部区域独立呈现深色主题效果。',
        markup: `<${tag} theme="dark"></${tag}>`,
      },
    ],
    accessibility: UX_KERNEL_ACCESSIBILITY,
  };
};

/** 返回某组件在指定共享内核框架中的文档；React 或缺失内核时返回 undefined */
export const frameworkDoc = (slug: string, framework: FrameworkId): FrameworkDoc | undefined => {
  if (framework === "react") return undefined;
  if (!hasWebComponentKernel(slug)) return undefined;
  const kernel = isUxWebComponentSlug(slug)
    ? (UX_KERNEL_DOCS[slug] ?? buildUxKernelDoc(slug))
    : KERNEL_COMPONENT_DOCS[slug as WebComponentKernelSlug];
  const id: KernelFrameworkId = framework;
  return {
    ...kernel,
    importPath: ENTRY_PATHS[id],
    usage: usageFor(id, kernel),
    setupNotes: setupNotes(id),
  };
};
