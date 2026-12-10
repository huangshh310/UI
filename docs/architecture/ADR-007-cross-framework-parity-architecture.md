# ADR-007：完整跨框架 parity 采用 SSR-first light DOM hydration 与薄框架适配层

- 状态：**已采纳并落地执行中**（当前落地细则见 [`docs/specs/cross-framework-kernel-spec.md`](../specs/cross-framework-kernel-spec.md)）
- 日期：2026-12-06（最近更新：2026-12-07）

## 背景

用户要求全部 canonical 组件最终支持 React、Vue、Svelte、Solid、Angular 与 Web，并且质量底线不是“行为可用”，而是视觉、行为、可访问性与完整 SSR 都一致。ADR-006 决定的 Web Components 内核仍然正确，但现有实现把 Shadow DOM、最小样式和“能直接使用”混在了一起；按新的质量标准继续复制这套实现，会系统性地制造不合格的“名义支持”。

## 决策

完整跨框架 parity 的目标架构分为四层：

1. **SSR render contract**：每个组件有一个框架无关的渲染契约，输出确定的 light DOM 结构、语义元素、`data-*` 状态与 ARIA 属性。渲染契约不包含交互行为，也不依赖 React。
2. **行为内核**：自定义元素优先接管已经存在的 light DOM；只有客户端直接渲染、服务端结构不存在时才自行补齐结构。行为内核负责事件、键盘、焦点、ARIA 状态与 attribute 同步，不知道 Vue/Svelte/Solid/Angular 的存在。
3. **样式契约**：跨框架组件使用随包分发的静态 CSS，样式只消费 `--ui-*` Token，并按 part/state/variant 选择器组织；消费者不要求用 Tailwind 扫描 `node_modules`。完整 SSR 页面必须在首次 HTML 中可见最终样式。
4. **薄框架适配层**：Vue、Svelte、Solid 与 Angular 的适配层只负责把框架 props/children/events 转成 SSR render contract，并在浏览器中确保内核注册。适配层不得复制键盘、焦点或状态机。React 继续使用 canonical React 实现；Web 使用同一 render contract 与行为内核。

新高标准组件不把 Shadow DOM 作为默认内部结构。Declarative Shadow DOM 在现代浏览器中已广泛可用，但框架 hydration 支持并不一致，Solid 仍有框架级问题；同时 Shadow DOM 不会继承文档中的 Tailwind 工具类与普通全局样式规则，每个组件都必须复制一套内部样式；SSR 内部结构也会成为用户或适配层必须手写的大块模板。light DOM hydration 是所有目标框架都能稳定序列化的最小公共契约。

现有 Shadow DOM 内核是过渡实现。它们可以证明行为共享方向，但在完成 render/style/SSR 契约迁移与逐框架验证前，不能再被产品界面表达为“完整跨框架支持”。

## 原因

完整 SSR 的唯一合理解释是：服务端 HTML 在 JavaScript 运行前已经包含语义结构与最终视觉样式，交互在浏览器加载后接管。交互逻辑不可能、也不需要“在服务端运行”。

light DOM 比 Shadow DOM 更适合这个目标：

- 任意框架都能序列化普通 HTML，不需要依赖框架对 DSD 的特殊处理；
- `--ui-*` Token、字体、排版、文档主题与普通全局样式自然参与同一 cascade；
- 静态 CSS 可以随 SSR HTML 一起生效，避免升级时的 FOUC；
- 行为内核可以 adopt 既有节点，而不是销毁并重建服务端 DOM。

代价是失去 Shadow DOM 的样式隔离，并且需要为各框架提供薄适配层。这个代价是有意接受的：用户选择的是跨框架一致性，而不是组件内部实现的最大封装性。样式冲突通过稳定的 `matt-*` 类名、cascade layers 与 Token 边界控制，而不是通过 Shadow DOM 控制。

## 范围与批次

目标是全部 canonical 组件，但不得一次性批量生成伪实现。交付顺序按依赖与风险排列：

1. 架构基座：render contract、hydration/adoption 工具、静态样式分发、SSR fixture 与视觉 parity 验证方法；
2. 基础控制件：button、input、textarea、checkbox、switch、toggle、slider、meter、avatar 等；
3. disclosure 与导航：accordion、collapsible、tabs、menu、navigation 类组件；
4. 浮层与复杂焦点管理：dialog、popover、combobox、select、data-table 等；
5. motion 与高交互组件；
6. AI 与智能体组件；
7. blocks：最后迁移，因为它们依赖前面组件已经完成 parity。

每个组件只有在同时满足以下条件后，才能在展示站标记为完整跨框架支持：

- SSR HTML 无客户端 JS 时包含正确语义结构与最终视觉样式；
- 浏览器升级后不重建服务端 DOM，不丢失焦点与输入状态；
- 键盘、焦点、ARIA 与公开事件有行为测试；
- 与 canonical React 的视觉回归/计算样式对比通过；
- Vue、Svelte、Solid、Angular 与 Web 的用法由真实适配层或真实 SSR contract 生成，不用 React 示例冒充。

## 被拒绝的方案

- **继续复制现有 Shadow DOM 无样式内核**：不能满足完整 SSR 与视觉 parity。
- **只提供 DSD 并要求用户手写 shadow template**：把组件内部结构泄漏成用户负担，也不能覆盖所有框架 hydration 路径。
- **把 React 运行时嵌入其他框架**：违背零依赖内核目标，也无法提供框架语义。
- **用 Mitosis 批量直出数百个组件**：ADR-006 的 POC 已证明输出质量不足；批量生成只会扩大漂移。
- **先用 React 示例填充所有框架文档**：制造虚假支持，明确禁止。

## 当前落地与验证

- **核心基座与回归保障**：已全部完成 Light DOM SSR-first 迁移（Node SSR 安全 `SafeHTMLElement`、原生表单 `FormData` 与 `form.reset()`、Top Layer 浮层与 RTL 碰撞翻转、活动浮层 `Escape` 栈、双轨无冲突事件 `matt-change`/`matt-select`、五大框架类型声明与 `@layer matt-ui.components` 作用域样式）。
- **已达 `full-parity` 验收**：`button`（与 canonical React 双主题计算样式 100% 一致，由 `apps/docs/e2e/button-parity.spec.ts` 守护）、`number-input`、`reasoning-effort` 及通过 `@matt-ui/web-components/ux` 按需注册的 479 个规格元素。
- **自动化验证**：`packages/web-components` 通过 24 个 Vitest 单元回归套件（75 项测试）与 14 项 Playwright 跨框架/SSR 端到端测试。

## 何时重新评估

当 Vue、Svelte、Solid、Angular 对 Declarative Shadow DOM 的序列化与 hydration 都有一等支持，且样式隔离的收益超过 SSR/主题继承成本时，可以重新评估 Shadow DOM。若未来框架适配层的维护成本超过行为内核收益，也应重新评估是否提供框架原生实现，但任何重新评估都不得降低“不得伪造支持状态”的约束。
