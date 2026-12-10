# 跨框架 Web Components 内核规范（Cross-Framework Kernel Spec v1.0）

> **状态**：正式规范（v1.0）  
> **参考实现**：`packages/web-components/`、`apps/docs/src/registry/framework-support.ts`  
> **关联 ADR**：[ADR-006](../architecture/ADR-006-cross-framework-components.md)、[ADR-007](../architecture/ADR-007-cross-framework-parity-architecture.md)

---

## 1. 架构分层与零复制原则

`@matt-ui/web-components` 是零框架运行时依赖的跨框架行为内核，由四层构成：

1. **SSR Render Contract**：确定的 Light DOM 结构、原生语义元素、`data-*` 状态与 ARIA 属性；服务端输出 HTML 在客户端 JS 运行前已具备完整语义与视觉。
2. **行为内核（Custom Elements）**：优先原地接管（Adopt）已有 Light DOM 节点，不销毁重建节点，不丢失初始焦点与输入值；仅在纯客户端渲染缺少子节点时自动补齐 DOM。
3. **静态样式契约（`styles.css`）**：全部规则包裹在 `@layer matt-ui.components` 中，只消费 `--ui-*` Token，无需 Tailwind 扫描 `node_modules`。
4. **薄框架适配层（`react` / `vue` / `svelte` / `solid` / `angular`）**：只负责浏览器安全注册与框架模板/JSX 类型声明，**严禁在适配层复制任何交互状态机**。

---

## 2. 运行时与 SSR 硬性契约

### 2.1 Node / SSR 安全与属性升级

- 所有自定义元素 `MUST` 继承 `SafeHTMLElement`（`src/utils/dom.ts`），在无 `HTMLElement` 的 Node.js SSR 环境中 `import "@matt-ui/web-components"` 及其任意框架子入口 `MUST NOT` 抛错。
- 元素注册 `MUST` 通过 `defineElement(tag, Ctor)` 守卫，防止 HMR 或重复导入引发 `DOMException`。
- 所有暴露 JS setter/getter 的元素 `MUST` 在 `connectedCallback` 中调用 `upgradeProperties(this, [...])`，保留在元素升级前由框架赋值的 own property。
- 涉及全局监听、定时器或观察器的元素 `MUST` 在 `disconnectedCallback` 中完整清理并重置逻辑状态，支持断开后重新挂载（reconnect）。

### 2.2 原生表单参与（Form Participation）

所有表单类自定义元素（`matt-input`、`matt-textarea`、`matt-number-input`、`matt-checkbox`、`matt-switch`、`matt-slider`、`matt-radio-group`、`matt-select`、`matt-combobox`、`matt-reasoning-effort`）`MUST` 通过 `src/utils/form-control.ts` 满足：

1. **`FormData` 提交**：原生输入包装件透传宿主 `name`、`required`、`readOnly`、`disabled`；非原生复合控件在 Light DOM 维护同步隐藏 `<input type="hidden" data-form-value>`，`new FormData(form)` `MUST` 包含当前值（禁用态遵循原生规范不提交）。
2. **`form.reset()` 还原**：首次连接时记录并同步 `defaultValue` / `defaultChecked`，所属 `<form>` 触发 `reset` 事件时同步还原属性、视觉与表单值。

### 2.3 双轨跨框架事件契约

为兼容 React 19 合成事件系统（React 19 的 `onSelect` / `onChange` 会命中内置文本选区或表单合成插件，拦截原生同名自定义事件）及 Vue / Svelte / Solid / Angular 标准监听：

- 值变更 `MUST` 通过 `emitChange(el, detail)` 同时派发 `change` 与无冲突自定义事件 `matt-change`（`bubbles: true, composed: true`）；
- 选项/菜单选择 `MUST` 通过 `emitSelect(el, detail)` 同时派发 `select` 与无冲突自定义事件 `matt-select`；
- `packages/web-components/src/react.ts` `MUST` 在 JSX 类型中声明 `onmatt-change`、`onmatt-select` 与小写 `onselect`。

---

## 3. 浮层、定位与嵌套交互契约

1. **多浮层 Escape 栈（`src/utils/overlay-controller.ts`）**：所有打开的浮层登记到统一 `activeStack`，按下 `Escape` 时 `MUST` 仅关闭栈顶最内层浮层，并在关闭后恢复触发器焦点。
2. **Top Layer 与碰撞定位（`src/utils/popup-positioner.ts`）**：
   - `matt-popover`、`matt-select`、`matt-menu`、`matt-combobox` 弹层 `MUST` 通过 `openPopupLayer` / `closePopupLayer` 使用原生 `popover="manual"` 渲染到浏览器 Top Layer（样式声明 `inset: auto; margin: 0;`），避免被祖先 `overflow: hidden` / `transform` / `backdrop-filter` 裁切或错位；
   - `matt-dialog` `MUST` 使用原生 `<dialog>.showModal()` / `close()`，并在 SSR 预带 `open` 属性时检测 `!dialog.matches(":modal")` 自动升级为真模态层；
   - `positionFixedPopup` `MUST` 基于物理 `left`/`top` 计算（修复 RTL 镜像），当下方空间不足且上方空间更充裕时自动向上翻转。
3. **嵌套隔离与键盘不劫持**：
   - `matt-accordion` / `matt-tabs` / `matt-dialog` 的事件委托与子项查询 `MUST` 校验 `closest("<host-tag>") === this`，禁止劫持嵌套子控件或面板内部 `<input>`/`<textarea>` 的方向键、`Home`/`End`、`Enter`；
   - `matt-combobox` 弹层关闭时 `MUST NOT` 拦截输入框的 `Home`/`End`/`Enter`；
   - `matt-tabs` / `matt-dialog` 动态生成的 DOM `id` `MUST` 携带单调递增实例前缀，杜绝同页多实例 ID 冲突。
4. **表格状态与观察器防环（`matt-data-table`）**：
   - 排序 `MUST` 记录初始行序（`initialOrder`），第三次点击恢复原始顺序；
   - 内部 DOM 重排前比对目标行序并在操作后调用 `observer?.takeRecords()`，杜绝 `MutationObserver` 死循环。

---

## 4. Light DOM 样式作用域与 UX 规格目录

1. **严格样式作用域**：所有组件样式位于 `@layer matt-ui.components`；选择器 `MUST` 使用精准直接子代或宿主限定（禁止 `matt-accordion-item [data-icon]` 类宽泛后代选择器误伤内部嵌套控件）。
2. **与 canonical React 视觉一致**：`full-parity` 组件的计算样式（背景、前景、描边、圆角、阴影、过渡时长、焦点环）`MUST` 与 `@matt-ui/ui` 逐项一致，并由 Playwright 像素/样式一致性测试守护（如 `apps/docs/e2e/button-parity.spec.ts`）。
3. **479 个 UX 规格元素按需分离**：
   - 规格数据由 `pnpm ux:sync` 从 `packages/ui/src/components/*/*.data.ts` 同步至 `packages/web-components/src/ux/part-01..20.ts`，通过 `@matt-ui/web-components/ux` 或 `registerMattUxElements()` 按需加载；
   - 运行时脚本经 `ux-runtime-sandbox.ts` 隔离执行，断开时强制回收全部定时器、动画帧、Observer 与监听器；动画类元素使用 `IntersectionObserver` + `visibilitychange` 在不可见时暂停渲染循环。

---

## 5. 五大框架类型声明与支持分级

| 入口                              | 类型声明机制                                                         | 构建/类型门禁                |
| --------------------------------- | -------------------------------------------------------------------- | ---------------------------- |
| `@matt-ui/web-components/react`   | 扩展 `react` JSX `IntrinsicElements`（含表单属性与 `onmatt-*` 事件） | `tsc -p tsconfig.react.json` |
| `@matt-ui/web-components/vue`     | `declare module "vue"` 扩展 `GlobalComponents`                       | `tsc -p tsconfig.json`       |
| `@matt-ui/web-components/svelte`  | `declare module "svelte/elements"` 扩展 `SvelteHTMLElements`         | `tsc -p tsconfig.json`       |
| `@matt-ui/web-components/solid`   | 扩展 `@solidjs/web` JSX 类型                                         | `tsc -p tsconfig.solid.json` |
| `@matt-ui/web-components/angular` | 导出 `MattAngularElementMap` 类型映射                                | `tsc -p tsconfig.json`       |

展示站通过 `apps/docs/src/registry/framework-support.ts` 作为支持分级唯一事实源，严格区分：

- **`full-parity`**：通过 ADR-007 全部 5 项验收（当前：`button`、`number-input`、`reasoning-effort` 及 479 个 `/ux` 元素）；
- **`behavior-kernel`**：已接入共享内核并验证 SSR 接管与核心交互，尚未完成完整视觉 parity（其余 18 组核心元素）；
- **`react-only`**：当前仅提供 canonical React 实现，不得伪造其他框架支持状态。
