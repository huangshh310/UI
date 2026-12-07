# @matt-ui/web-components

matt-ui 的跨框架 Web Components 内核。当前第一批包含：

- `<matt-avatar>`
- `<matt-button>`
- `<matt-input>`
- `<matt-textarea>`
- `<matt-slider>`
- `<matt-meter>`
- `<matt-checkbox>`
- `<matt-radio>` / `<matt-radio-group>`
- `<matt-reasoning-effort>`
- `<matt-switch>`
- `<matt-toggle>`
- `<matt-collapsible>`
- `<matt-tabs>` / `<matt-tab-list>` / `<matt-tab>` / `<matt-tab-panel>`
- `<matt-dialog>`
- `<matt-popover>`
- `<matt-select>` / `<matt-option>`
- `<matt-menu>` / `<matt-menu-item>`
- `<matt-combobox>`
- `<matt-data-table>` / `<matt-data-column>` / `<matt-data-row>` / `<matt-data-cell>`

这些元素不依赖任何框架运行时。导入入口后注册自定义元素：

```ts
import "@matt-ui/web-components";
import "@matt-ui/web-components/styles.css";
```

完整 SSR 契约要求组件语义结构直接出现在 light DOM 中。以 Button 为例：

```html
<matt-button variant="primary">
  <button type="button">保存</button>
</matt-button>
```

自定义元素升级后会接管这个原生 button，而不是重建它；因此服务端 HTML 在 JavaScript 运行前已经具备语义与最终视觉。

## 框架接入

所有框架共享同一个行为内核；框架入口只负责注册与类型适配，不包含第二套组件实现。

### React 19

```tsx
import "@matt-ui/web-components/react";

export function SaveButton() {
  return (
    <matt-button variant="secondary" onClick={() => console.log("save")}>
      <button type="button">保存</button>
    </matt-button>
  );
}
```

React 入口会补全 JSX 的 `IntrinsicElements` 类型。

### Vue

```ts
// main.ts
import "@matt-ui/web-components/vue";
```

Vite 模板编译需要保留自定义元素：

```ts
vue({
  template: {
    compilerOptions: {
      isCustomElement: (tag) => tag.startsWith("matt-"),
    },
  },
});
```

模板中使用同一 SSR 结构：`<matt-button @click="save"><button type="button">保存</button></matt-button>`。

### Svelte

```ts
// 入口模块
import "@matt-ui/web-components/svelte";
```

模板中直接使用 `<matt-checkbox checked={checked} onchange={save} />`；Svelte 原生支持自定义元素。

### Solid 2

```tsx
import "@matt-ui/web-components/solid";

export function SaveButton() {
  return (
    <matt-button variant="secondary">
      <button type="button">保存</button>
    </matt-button>
  );
}
```

Solid 入口按 Solid 2 的 `@solidjs/web` JSX 类型模型补全标签类型；消费方 `tsconfig` 应使用 `jsxImportSource: "@solidjs/web"`。

### Angular

```ts
import { CUSTOM_ELEMENTS_SCHEMA, Component } from "@angular/core";
import "@matt-ui/web-components/angular";

@Component({
  template: `<matt-button (click)="save()"><button type="button">保存</button></matt-button>`,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SaveButtonComponent {
  save() {}
}
```

## 注册时序

框架适配入口为了在 SSR/Node 模块图中保持安全，会在浏览器环境中异步加载并注册元素。自定义元素注册前已经出现在文档中的标签会在定义后自动升级；如果应用需要在首次渲染前确保注册完成，可以显式 `await` 对应入口导出的注册函数。

## 状态与事件约定

布尔状态使用同名 attribute/property，例如 `disabled`、`checked`、`loading`。表单类元素的值使用 `value` 或 `checked`；变更事件向外派发 `input` / `change`。视觉样式随 `@matt-ui/web-components/styles.css` 分发，并消费宿主应用已有的 `--ui-*` Token。

## 当前边界

当前内核已覆盖独立控制件、组合控件、浮层、选择器与数据表格的基础行为。Button 已按 SSR-first light DOM parity 契约迁移；其余组件仍是过渡行为内核，不是 React 组件库的一比一迁移。虚拟滚动、列宽调整、复杂单元格渲染、服务侧排序/分页等高级数据场景仍由 React 高层组件承载；跨框架内核只沉淀可明确复用的交互语义。
