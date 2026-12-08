# matt-ui 工程与协议规范体系（Specs）

本目录沉淀 `matt-ui` 平台所有**当前生效**的工程规范与协议标准。规范中的 `MUST` / `MUST NOT` / `SHOULD` / `MAY` 按 RFC 2119 解释，与自动化门禁及端到端测试共同构成平台质量契约。

> 选型背景与取舍历史见 [`docs/architecture/`](../architecture/)；全仓统一术语见 [`CONTEXT.md`](../../CONTEXT.md)；日常研发完成标准见 [`AGENTS.md`](../../AGENTS.md)。

## 规范清单

| 规范文档                                                             | 版本 | 适用范围                                                                                                                                         |
| -------------------------------------------------------------------- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| [`component-delivery-spec.md`](./component-delivery-spec.md)         | v2.0 | `@matt-ui/ui`、`@matt-ui/motion` 组件与页面区块的目录结构、类型/样式/无障碍/安全红线、TDD 流程与工作证明核对单                                   |
| [`design-tokens-spec.md`](./design-tokens-spec.md)                   | v1.0 | `@matt-ui/tokens` 变量命名、双主题语义色、WCAG AA 对比度门槛、层级/动效刻度与 Registry 双轨样式注入                                              |
| [`cross-framework-kernel-spec.md`](./cross-framework-kernel-spec.md) | v1.0 | `@matt-ui/web-components` SSR-first Light DOM 接管、原生表单参与、Top Layer 浮层、跨框架事件、五大框架适配与支持分级                             |
| [`registry-and-cli-spec.md`](./registry-and-cli-spec.md)             | v1.0 | `registry.json` 单文件扁平化生成、精确版本锁定、`registry:validate` 校验与 `@matt-ui/cli` 安全边界                                               |
| [`ai-surface-spec.md`](./ai-surface-spec.md)                         | v1.0 | 面向智能体（Agent）的受限语义视图协议、路径派生稳定 ID、JSON Schema 校验、`rankWith` 渲染注册表与纯文本降级（同步发布至 `/ai-surface-spec.txt`） |

## 维护约定

1. **规范与代码同步演进**：凡变更公开契约、安全红线、Token 刻度或 CLI 行为，必须在同一提交内更新对应 Spec。
2. **禁止保留失效草案**：已落地的方案直接升级对应 Spec 与 ADR 状态，不再在仓库内保留过期的立项蓝图或阶段性草稿。
3. **验证可复现**：每条硬性规范都应对应仓库中可实际执行的自动化门禁命令（`oxlint`、`tsc`、`vitest`、`registry:validate`、`playwright` / `axe`）。
