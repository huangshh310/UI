# ADR-006：跨框架组件以 Web Components 为内核，不采用 Mitosis 直出代码

- 状态：**已采纳（Light DOM SSR 演进细则见 [ADR-007](./ADR-007-cross-framework-parity-architecture.md) 与 [跨框架内核规范](../specs/cross-framework-kernel-spec.md)）**
- 日期：2026-12-05（最近核验：2026-12-07）

## 背景

用户要求组件库支持 React、Vue、Svelte、Angular 与 Solid。直接为五个框架分别复制组件，会让键盘行为、焦点管理、校验和样式在五个实现中漂移；Mitosis 看起来可以把单源 JSX-lite 编译成多框架原生代码，因此先做 `poc/cross-framework` 验证。

## POC 结果

`@builder.io/mitosis@0.14.4` 能生成五个目标的文件，但输出存在实质问题：

- React 默认依赖 styled-jsx；改成 `style-tag` 后，样式作用域选择器仍生成错误的后代关系；
- 动态 class 在 React/Vue/Angular 中生成不一致且明显错误的拼接；
- Angular 的回调属性只是 `@Input()` 函数，不是符合 Angular 语义的 `@Output()` 事件；
- 组件 selector 直接取文件名，无法保证符合 Angular 自定义元素命名约束；
- 跨框架事件、受控值与插槽语义仍需要大量目标特定补丁。

因此 Mitosis 目前只适合演示，不适合作为 matt-ui 的生产级单源实现。

## 决策

跨框架组件以零依赖 Web Components 为行为与样式内核，按批次交付：

1. `packages/web-components` 提供自定义元素实现；
2. React、Vue、Svelte、Angular、Solid 通过各自框架的自定义元素支持直接使用；
3. 需要更 idiomatic 的封装时，再在某个框架外增加薄适配层，不在适配层复制行为；
4. 第一批只覆盖不依赖复杂浮层行为的控制件；复杂组件必须先有框架无关的行为内核，不能简单套壳。

## 原因

Web Components 是浏览器标准，天然能被五个目标框架消费。行为集中在同一实现中，符合 deep module 的 leverage 与 locality：修复一次，所有框架受益。相比把 React 运行时塞进每个框架，零依赖自定义元素也更小；相比 Mitosis，它不引入错误代码生成和五套目标差异。

该方案也有代价：Shadow DOM 的 SSR、表单参与和框架类型提示需要逐组件设计。因此第一版只把它作为跨框架内核，不宣称已有 React 复杂组件全部完成跨框架迁移。

## 验证

POC 文件保留在 `poc/cross-framework`，可运行：

```bash
pnpm --filter @matt-ui/poc-cross-framework build
```

正式跨框架内核必须有自定义元素行为测试与至少一个浏览器端到端验证。

## 何时重新评估

当 Mitosis 对样式作用域、框架事件和受控组件的输出稳定，或五个框架都需要深度 idiomatic API 且 Web Components 包装成本超过收益时，重新评估单源编译或手写适配层。
