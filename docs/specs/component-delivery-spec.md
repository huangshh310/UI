# 组件与扩展包研发交付规范（Component Delivery Spec v2.0）

> **状态**：正式规范（v2.0）  
> **用途**：面向工程师与自主编码智能体的标准交付契约与工作证明（Proof-of-Work）核对单  
> **配套文档**：[AGENTS.md](../../AGENTS.md)、[CONTEXT.md](../../CONTEXT.md)、[design-tokens-spec.md](./design-tokens-spec.md)、[registry-and-cli-spec.md](./registry-and-cli-spec.md)、[cross-framework-kernel-spec.md](./cross-framework-kernel-spec.md)

---

## 1. 任务输入规格模板（Task Input Spec）

新建或重构组件/区块前，任务书 `MUST` 明确以下 7 项契约：

```yaml
component:
  name: "<kebab-case 名称，如 ai-surface-agent>"
  package: "@matt-ui/ui | @matt-ui/motion"
  entry: "root | catalog (仅 *.data.ts 规格组件)"
  category: "buttons | forms | overlays | display | navigation | motion | ai | blocks"
  interaction_base: "none | @base-ui/react | @ui-sdk/* (仅限批准的复杂行为原语)"
  siblings_reused:
    - "../button/index.js"
  public_exports:
    components: ["PascalName"]
    types: ["PascalNameProps"]
```

### 1.1 包边界与子入口准则

- **动效边界**：需要弹簧物理、拖拽手势或布局过渡动效 → `packages/motion`；其余全部组件与区块 → `packages/ui`（**`MUST NOT` 引入 `motion` 依赖**）。
- **目录与主包体积边界**：
  - 手写核心/AI/区块组件（当前 109 个）导出自 `@matt-ui/ui` 主入口；
  - 由 `*.data.ts` 驱动的扩展规格组件（当前 479 个）导出自 `@matt-ui/ui/catalog`，并通过 `pnpm ux:sync` 同步至 `@matt-ui/web-components/ux`，不得污染主入口体积。
- **交互底座边界（ADR-001）**：
  - 原生语义元素足够时零底座；
  - 通用交互原语使用 `@base-ui/react`；
  - 仅 `@base-ui/react` 缺口的复杂原语（`Tree`、`ReorderList`、`CommandMenu`、`ResizablePanels`、`TriggerMenu`、`TokenInput`、`Waterfall`、`ColorPicker`）可使用精确锁版本的 `@ui-sdk/*`；
  - 单组件 `MUST NOT` 混用多套交互底座，底座类型 `MUST NOT` 经公开入口泄漏。

---

## 2. 目录结构与代码契约（Invariants）

### 2.1 标准目录布局

每个组件独立一个目录 `packages/{ui|motion}/src/components/<name>/`：

- `<name>.types.ts`：全部对外承诺的类型定义（基于 React 19 `ComponentProps<...>` 透传 `ref` 与原生属性，**禁止使用丢弃 `ref` 的旧式 `HTMLAttributes`**）；
- `<name>.variants.ts`：全部 CVA 样式变体与静态类名常量（**严禁命名为 `*.styles.ts`**）；
- `<name>.tsx`：组件主实现（交互组件顶部携带 `"use client"`）；
- `<name>.test.tsx`：基于公开入口（`../../index.js`）的行为测试；
- `<name>.meta.json`：Registry 条目元数据（含准确 `name`、`type`、`categories`、`description`）；
- `index.ts`：统一聚合导出组件与类型。

### 2.2 编码与架构硬性红线

1. **第一方品牌纯净度**：
   - 源码注释、`.meta.json`、`registry/` 产物、Storybook 故事与 `apps/docs` 示例中，`MUST NOT` 出现外部竞品组件库或第三方商业模型名称（真实 npm 依赖导入与 ADR 选型记录除外）。
2. **单文件源码分发兼容（见 `registry-and-cli-spec.md`）**：
   - 包内相对导入 `MUST` 写 `.js` 扩展名；复用兄弟组件 `MUST` 从 `../<sibling>/index.js` 导入。
   - 公开类型统一声明在 `<name>.types.ts`，`MUST NOT` 在 `<name>.tsx` 中重复 `export type` 同名标识符，且内部拆分模块按字母序排布以避免扁平合并后的 TDZ。
3. **样式与 Token 契约（见 `design-tokens-spec.md`）**：
   - Tailwind 类名 `MUST` 写成完整静态字面量，禁止模板字符串拼接变体前缀。
   - 颜色、圆角、阴影、动效时长（`--ui-duration-*`）与浮层层级（`--ui-z-*`）`MUST` 来自 `--ui-*` Token，严禁硬编码紫色阴影、固定毫秒或非刻度 `z-index`。
   - `@matt-ui/ui/styles.css` 不包含 Tailwind Preflight，组件基础类 `MUST` 显式声明盒模型、边框与按钮/表单重置。
4. **无障碍硬性底线（WCAG AA）**：
   - 浅色与深色双主题下，正文及柔和底色徽章/标签对比度 `>= 4.5:1`，表单边框与焦点环对比度 `>= 3:1`；`MUST NOT` 对已使用 `text-muted-foreground` 的文字再叠乘低不透明度导致对比度跌破 `4.5:1`。
   - 所有纯滚动容器（`overflow-x-auto` / `overflow-y-auto`）`MUST` 可键盘聚焦（`tabIndex={0}` + `focus-visible` 焦点环，并附 `oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex` 说明）。
   - 页面可能出现多实例的区块或组合组件，其 `<nav>` 与 `Breadcrumb` 地标 `MUST` 结合 `useId()` 生成唯一 `aria-label`；`Accordion` 面板遵循 WAI-ARIA APG 避免多实例 `region` 地标泛滥。
   - 所有动效与微交互 `MUST` 响应 `prefers-reduced-motion: reduce`。
5. **安全底线**：
   - 所有渲染到 `<a href>` 的外部链接 `MUST` 经协议白名单校验（仅允许 `http:` / `https:`），拒绝 `javascript:`、`vbscript:` 与危险 `data:` URI。
   - 禁止 `eval` / `Function` 动态脚本执行；外部正则校验必须限制输入长度并捕获异常防止 ReDoS；键值映射使用 `Object.hasOwn` / `Object.create(null)` 防止原型污染。
   - 导出 CSV 等文本文件时 `MUST` 防止电子表格公式注入与正确转义引号/换行。
6. **静态复杂度红线（`.oxlintrc.json`）**：
   - 单文件有效代码 `<= 300` 行、单函数 `<= 50` 行、块嵌套深度 `<= 3`、圈复杂度 `<= 10`、禁用 `var`。
7. **展示站示例导入一致性**：
   - `apps/docs/src/demos/<name>/*.tsx` 中从 `@matt-ui/ui` 导入的标识符会在构建时改写为 `@/components/ui/<name>`，仅允许引入该组件自身公开导出的成员（479 个规格目录示例从 `@matt-ui/ui/catalog` 引入）。

---

## 3. 标准 TDD 研发流水线

1. **脚手架初始化**：运行 `pnpm component:new <name>`，并在包入口 `index.ts`（或 `@matt-ui/ui/catalog`）登记导出。
2. **测试先行（Red）**：在 `<name>.test.tsx` 中仅从公开入口导入，覆盖核心状态机、受控/非受控行为、键盘/ARIA 交互、安全边界与回调契约。
3. **最小完备实现（Green）**：完成 `*.types.ts`、`*.variants.ts` 与 `*.tsx`，确保 Vitest 全绿且 `oxlint` 零错误。
4. **同步与生成产物**：若修改了规格数据先跑 `pnpm ux:sync`；运行 `pnpm registry:generate && pnpm registry:validate` 更新并校验 `registry/` 与 `registry.json`。
5. **展示站与双主题验证**：补齐 `apps/docs/src/demos/<name>/` 与 `apps/docs/src/registry/<name>.doc.ts`，在 `apps/docs/src/registry/registry.ts` 登记，补充双主题 Playwright 行为与 Axe 零违规用例。

---

## 4. 工作证明核对单（Proof-of-Work Checklist）

提交前 `MUST` 在最终代码状态上真实执行并确认以下适用门禁全部退出码为 `0`：

- [ ] **静态与格式门禁**：`pnpm lint && pnpm format:check`（0 warnings / 0 errors）。
- [ ] **全仓类型门禁**：`pnpm typecheck`（全部工作区包与展示站/Storybook 通过）。
- [ ] **单元行为门禁**：`pnpm test`（全仓 Vitest 通过，无未捕获异常与定时器泄漏）。
- [ ] **生产构建门禁**：`pnpm build`（全部 8 个包与应用构建成功，含展示站全量 SSG 与 Storybook）。
- [ ] **Registry 生成与校验门禁**：`pnpm registry:generate && pnpm registry:validate`（及提交前 `pnpm registry:check` 零 diff）。
- [ ] **消费方无 Tailwind 端到端门禁**：改动 `packages/ui`、`packages/motion` 或 `packages/tokens` 时运行 `pnpm test:consumer`（双主题样式、焦点环与 Axe WCAG 对比度通过）。
- [ ] **Registry 真实 CLI 安装门禁**：改动组件或脚本时运行 `pnpm test:registry`（临时工程 CLI 安装、`tsc`、Vite 构建与浏览器校验通过）。
- [ ] **跨框架内核门禁**：改动 `packages/web-components` 或 `*.data.ts` 时运行 `pnpm ux:sync && pnpm --filter @matt-ui/web-components test:e2e`。
- [ ] **展示站全量 E2E 与无障碍门禁**：改动 `apps/docs` 或 `docs/specs/ai-surface-spec.md` 时运行 `pnpm --filter @matt-ui/docs e2e`。
