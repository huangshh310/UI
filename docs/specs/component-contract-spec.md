# 组件数据与交互契约规范（Component Contract Spec v1.0）

> **状态**：正式规范（v1.0）  
> **适用范围**：`@matt-ui/ui`、`@matt-ui/motion` 的全部组件、区块与模板；`@matt-ui/web-components` 内核元素遵守第 3、4、5 节的数据、事件与状态条款。  
> **参考实现**：`packages/ui/src/components/data-state/`（契约原语）、`packages/motion/src/components/plan-usage-meter/`（数据驱动组件）  
> **配套文档**：[component-delivery-spec.md](./component-delivery-spec.md)、[registry-and-cli-spec.md](./registry-and-cli-spec.md)、[cross-framework-kernel-spec.md](./cross-framework-kernel-spec.md)

核心原则：组件不绑定业务数据、不绑定接口、不绑定状态管理工具；数据与业务逻辑由使用者提供，组件负责渲染与交互。

---

## 1. 组件分类

`<name>.meta.json` 的 `kind` 字段声明组件分类，分类决定适用条款，契约测试按分类校验。

| kind      | 判定                                                   | 适用条款              |
| --------- | ------------------------------------------------------ | --------------------- |
| `data`    | 渲染使用者提供的列表、度量、记录、对话、文件等业务数据 | 全部条款              |
| `form`    | 采集用户输入的控件                                     | 第 2、4、5.2、6~8 节  |
| `overlay` | 对话框、抽屉、浮层、菜单                               | 第 2、4、6~8 节       |
| `control` | 按钮、开关、导航等无业务数据的交互原语                 | 第 2、4、6~8 节       |
| `effect`  | 装饰性动效与纯展示原语                                 | 第 2、4.1~4.3、6~8 节 |

## 2. 数据独立

1. 组件源码（测试文件以外）`MUST NOT` 定义或回退到示例业务数据（人员、模型、价格档位、文件、指标、对话、建议词、礼品清单等）。缺少数据时进入空态（第 5 节），`MUST NOT` 渲染内置样例。
2. 允许的内置常量限于 UI 配置：色板、动画档位、尺寸刻度、默认文案（`labels`）。
3. 示例数据 `MUST` 放在 `apps/docs/src/demos/<name>/data.ts(x)`，示例文件通过相对导入引用；详情页「代码」页签同时展示示例文件与它引用的 data 文件。
4. 测试数据写在测试文件内。

## 3. 数据模型与适配

1. `data` 组件 `MUST` 导出数据模型类型 `<Name>Data`（整体模型）或 `<Name>Item`（列表条目），通过 `data` 属性接收。
2. `data` 组件 `MUST` 支持 adapter：Props 组合 `DataSourceProps<<Name>Data, TSource>`，组件声明为泛型 `<TSource = <Name>Data>`，内部以 `useAdaptedData` 转换。未提供 adapter 时类型检查要求 `data` 已是数据模型。

   ```tsx
   <PlanUsageMeter
     data={apiResponse}
     adapter={(res: QuotaResponse) => ({
       total: res.quota.limit,
       categories: res.usage.map((row) => ({ label: row.feature, value: row.calls })),
     })}
   />
   ```

3. 组件 `MUST NOT` 发起网络请求，`MUST NOT` 读写 `localStorage` / `sessionStorage` / 全局单例，`MUST NOT` 依赖数据请求库（SWR、TanStack Query、axios 等）或状态管理库（Redux、Zustand、Jotai、MobX、Recoil、Valtio 等）。
4. 数字、金额、日期的展示格式 `MUST` 可通过 `formatValue` / `formatDate` 覆盖，默认实现不写死地区。

## 4. Props 与交互

1. **内容**：组件内部生成的用户可见文案（按钮文字、状态提示、计数模板、默认无障碍名称）`MUST` 收进 `labels?: Partial<<Name>Labels>`，含变量的文案使用函数值，例如 `remaining: (value, unit) => string`。与原生同名的属性（`placeholder`、`title`、`aria-label`）沿用原生属性；标题、说明等内容槽使用 `ReactNode`。
2. **样式**：根节点透传 `className` / `style` 并经 `cn` 合并；内部结构节点 `MUST` 带稳定的 `data-slot`；尺寸与表面差异以 `size`、`variant`、`surface` 字面量联合表达；按数据着色的颜色可经数据字段或 `palette` 覆盖。
3. **主题**：视觉值只来自 `--ui-*` Token，浅色与深色自动适配。
4. **类型**：Props、数据模型、`labels`、事件载荷全部从 `<name>.types.ts` 导出；`MUST NOT` 使用 `any`；枚举使用字面量联合。
5. **事件**：每个业务动作（升级、刷新、删除、审批、提交、跳转等）`MUST` 提供 `on<Action>` 回调；未提供回调时 `MUST NOT` 渲染该动作入口，`MUST NOT` 以内部状态模拟成功。
6. **受控与非受控**：核心交互状态（`value`、`open`、`selected`、`expanded`、`activeTab`、`page` 等）`MUST` 同时支持 `x`、`defaultX` 与 `onXChange`。

## 5. 状态

1. `data` 组件 `MUST` 组合 `DataStatusProps`：`status`（`"loading" | "empty" | "error" | "success"`）、`error`、`onRetry`、`loadingState`、`emptyState`、`errorState`。
   - 未传 `status` 时以 `resolveDataStatus(status, isEmpty)` 推导；
   - 数据区域使用 `DataState` 渲染状态视图（加载态 `aria-busy` 与读屏文案，错误态 `role="alert"` 与可选重试）；
   - 状态文案经 `labels` 覆盖（`<Name>Labels` 继承 `DataStateLabels`）；
   - 标题、周期切换、刷新等框架区域在非成功态保持可见。
2. `form` 组件 `MUST` 支持 `disabled`、`required`、错误提示，适用时支持 `readOnly`；按钮类控件支持 `loading` 与 `disabled`。

## 6. 源码与文档

1. 组件详情页提供：预览、用法（可复制）、源码（安装后文件，可复制）、安装（CLI 与手动；依赖来自 `registry.json`）、Props 表、Events 表、类型（`<name>.types.ts`）、示例（含 data 文件）、可访问性。
2. `ComponentDoc.api` `MUST` 一行一个属性，名称不合并；以 `on` 加大写字母开头的属性自动归入 Events 表。`data` 组件的 api `MUST` 列出 `data`、`adapter`、`status`、`error`、`onRetry`、`loadingState`、`emptyState`、`errorState`、`labels`。
3. `ComponentDoc.usage` 对 `data` 组件 `MUST` 展示 adapter 转换、事件回调与状态属性。
4. 示例文件以默认导出提供示例组件；`data` 组件 `MUST` 包含状态示例（加载、空、错误）与 adapter 示例。

## 7. 组件独立性

1. 每个组件可经 `pnpm dlx @matt-ui/cli add` 独立安装与二次修改。
2. 组件间复用经兄弟出口：`packages/ui` 内使用 `../<name>/index.js`，`packages/motion` 使用 `@matt-ui/ui/<name>`；Registry 生成器把两者统一改写为 `@/components/ui/<name>` 并登记依赖。

## 8. 统一质量标准

1. **响应式**：320px 宽度下不溢出，宽度自适应使用容器查询或流式布局。
2. **主题与无障碍**：双主题 WCAG AA；遵循 `prefers-reduced-motion`；纯滚动容器可键盘聚焦。
3. **测试**：行为测试覆盖用户数据渲染、adapter 转换、空 / 加载 / 错误态、事件载荷、`labels` 覆盖与受控模式。
4. **性能**：派生数据 `useMemo`；长列表分页或虚拟化；动画只驱动 `transform` / `opacity`；`MUST NOT` 每帧 `setState`。

## 9. 自动化门禁

| 门禁                                          | 校验内容                                                                                                                   |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `packages/*/src/contract.test.ts`             | meta.json 声明 kind；`data` 组件类型组合 `DataSourceProps` 与 `DataStatusProps`；禁止网络、存储、动态执行与数据/状态库导入 |
| `apps/docs/scripts/generate-demo-loaders.mjs` | 每个 specimen 文件以默认导出提供示例；缺失时构建期静态生成失败                                                             |
| `pnpm --filter @matt-ui/docs e2e`             | 详情页用法 / 源码 / 安装 / Props / Events / 类型分区与双主题 axe 检查                                                      |
