# @matt-ui/web-components

`matt-ui` 的零框架运行时依赖、SSR-first Light DOM 跨框架 Web Components 内核（设计规范见 [`docs/specs/cross-framework-kernel-spec.md`](../../docs/specs/cross-framework-kernel-spec.md)）。

## 包含元素

### 核心共享内核（21 组自定义元素，默认入口注册）

- **操作与展示**：`<matt-button>`、`<matt-avatar>`、`<matt-meter>`、`<matt-toggle>`
- **表单与输入**：`<matt-input>`、`<matt-textarea>`、`<matt-number-input>`、`<matt-checkbox>`、`<matt-switch>`、`<matt-slider>`、`<matt-radio-group>` / `<matt-radio>`、`<matt-select>` / `<matt-option>`、`<matt-combobox>`、`<matt-reasoning-effort>`
- **展开与导航**：`<matt-accordion>` / `<matt-accordion-item>`、`<matt-collapsible>`、`<matt-tabs>` / `<matt-tab-list>` / `<matt-tab>` / `<matt-tab-panel>`
- **浮层与数据**：`<matt-dialog>`、`<matt-popover>`、`<matt-menu>` / `<matt-menu-item>`、`<matt-data-table>` / `<matt-data-column>` / `<matt-data-row>` / `<matt-data-cell>`

### 扩展规格目录（480 个跨框架 UX 元素，按需子入口）

```ts
import "@matt-ui/web-components/ux";
// 或通过主入口动态加载：
import { registerMattUxElements } from "@matt-ui/web-components";
await registerMattUxElements();
```

## 快速接入

```ts
import "@matt-ui/web-components";
import "@matt-ui/web-components/styles.css";
```

所有自定义元素继承 Node/SSR 安全的 `SafeHTMLElement`，服务端直接导入不会报 `HTMLElement is not defined`。组件采用 Light DOM SSR-first 接管契约——服务端 HTML 在 JS 运行前即拥有语义与最终样式，客户端升级后原地接管节点：

```html
<matt-button variant="primary">
  <button type="button">保存</button>
</matt-button>
```

## 五大框架薄适配入口

各框架入口均共享同一行为内核，只负责浏览器安全注册与框架模板/JSX 类型声明，不复制组件逻辑：

- **React 19**（`@matt-ui/web-components/react`）：补全 JSX `IntrinsicElements` 类型，支持无冲突自定义事件 `onmatt-change` / `onmatt-select`（规避 React 19 内置合成事件对原生 `change`/`select` 的拦截）。
- **Vue 3**（`@matt-ui/web-components/vue`）：扩展 `GlobalComponents` 类型；在 Vite 中配置 `compilerOptions.isCustomElement = (tag) => tag.startsWith("matt-")`。
- **Svelte 4/5**（`@matt-ui/web-components/svelte`）：扩展 `svelte/elements` 的 `SvelteHTMLElements` 类型。
- **Solid 2**（`@matt-ui/web-components/solid`）：按 `@solidjs/web` JSX 模型补全自定义元素标签类型（`jsxImportSource: "@solidjs/web"`）。
- **Angular 17+**（`@matt-ui/web-components/angular`）：导出 `MattAngularElementMap` 类型，组件声明 `schemas: [CUSTOM_ELEMENTS_SCHEMA]` 即可使用。

## 原生表单、事件与浮层契约

- **表单提交与重置**：全部表单元素支持原生 `<form>` 的 `new FormData(form)` 提交与 `form.reset()` 初始值恢复（`name` / `required` / `readOnly` 与 `defaultValue` / `defaultChecked` 同步）。
- **双轨事件分发**：值变更同时派发标准 `change` 与无冲突 `matt-change`（`detail: { value, checked }`）；选项/菜单选中同时派发 `select` 与 `matt-select`。
- **Top Layer 与键盘**：浮层使用原生 `popover="manual"` Top Layer 与 `<dialog>.showModal()`，支持视口碰撞翻转、物理坐标 RTL 定位及活动浮层栈逐层 `Escape` 关闭。
- **样式层**：`@matt-ui/web-components/styles.css` 包裹在 `@layer matt-ui.components` 中，只消费 `--ui-*` Token，并采用精准作用域选择器避免嵌套组件互相污染。

## 支持分级现状

- **`full-parity`（已通过 ADR-007 完整验收）**：`button`、`number-input`、`reasoning-effort` 及 480 个 `/ux` 规格元素。
- **`behavior-kernel`（共享行为内核）**：其余 18 组核心控制件、组合控件、浮层与基础数据表格；高级数据场景（虚拟滚动、列宽拖拽、分面筛选）仍由 `@matt-ui/ui` 高层组件承载。
