/** frame / rating 等组合式内核组件的跨框架文档。 */
import type { KernelComponentDoc } from "../types";
import { booleanAttribute, kernelExample, numberAttribute, stringAttribute } from "./api";

const FRAME = `<matt-frame spacing="default">
  <div data-slot="frame-panel-header">
    <div data-slot="frame-panel-title">Section header</div>
    <div data-slot="frame-panel-description">Description for the section</div>
  </div>
  <div data-slot="frame-panel">
    <p class="m-0 text-sm">Panel content</p>
  </div>
  <div data-slot="frame-panel-footer">
    <span class="text-xs">Footer note</span>
  </div>
</matt-frame>`;
const RATING = `<matt-rating value="3.5" step="0.5" size="default">
  <div data-part="track" role="slider" tabindex="0" aria-label="评分" aria-valuemin="0" aria-valuemax="5" aria-valuenow="3.5" aria-valuetext="3.5 / 5">
    <span data-part="star"><svg data-part="base" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/></svg><span data-part="fill" style="width: 100%"><svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/></svg></span></span><span data-part="star"><svg data-part="base" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/></svg><span data-part="fill" style="width: 100%"><svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/></svg></span></span><span data-part="star"><svg data-part="base" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/></svg><span data-part="fill" style="width: 100%"><svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/></svg></span></span><span data-part="star"><svg data-part="base" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/></svg><span data-part="fill" style="width: 50%"><svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/></svg></span></span><span data-part="star"><svg data-part="base" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/></svg><span data-part="fill" style="width: 0%"><svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/></svg></span></span>
  </div>
</matt-rating>`;

export const compositionDocs = {
  frame: {
    markup: FRAME,
    summary:
      "跨框架节段容器内核。外壳统一持有 --frame-panel-bg/边框/同心圆角变量，inverse/ghost 只在一个地方改变量指向即同步所有面板；客户端元素只做 attribute → data-* 镜像，SSR 结构注册前已具备完整视觉与 layout。",
    examples: [
      kernelExample(
        "basic",
        "基本节段",
        "header/panel/footer 三段；面板按同心圆角嵌在外壳内侧。",
        FRAME,
      ),
      kernelExample(
        "stacked",
        "堆叠面板",
        "stacked attribute 合并相邻面板接缝与圆角。",
        `<matt-frame stacked>
  <div data-slot="frame-panel"><p class="m-0 text-sm">Panel A</p></div>
  <div data-slot="frame-panel"><p class="m-0 text-sm">Panel B</p></div>
</matt-frame>`,
      ),
    ],
    api: [
      stringAttribute("matt-frame.variant", "default / inverse / ghost"),
      stringAttribute("matt-frame.spacing", "xs / sm / default / lg 面板间距分级"),
      booleanAttribute("matt-frame.stacked", "相邻面板合并接缝与共享边框"),
      booleanAttribute("matt-frame.dense", "面板负外边距与外边框齐平"),
    ],
    sourceFiles: ["frame.ts"],
    accessibility: [
      "header/footer 用 data-slot 标记的语义元素承载；SSR 作者可自由升级为 header/footer 地标。",
    ],
  },
  rating: {
    markup: RATING,
    summary:
      "跨框架星级评分内核。data-part=fill 覆盖层按宽度百分比裁切实心星实现分数填充；客户端元素承担 slider 键盘模型、指针比例换算、change/matt-change 双事件派发与隐藏 input 表单参与，SSR 结构存在时 adopt 不重建。",
    examples: [
      kernelExample(
        "basic",
        "分数填充",
        "fill 覆盖层宽度决定填充比例；SSR 结构在无 JS 时已呈现 3.5 星。",
        RATING,
      ),
    ],
    api: [
      stringAttribute("matt-rating.value", "当前分值；分数按 width 百分比呈现部分填充"),
      numberAttribute("matt-rating.max", "最大分值（星星数量）", "5"),
      numberAttribute("matt-rating.step", "交互步进精度：1 / 0.5 / 0.1", "1"),
      booleanAttribute("matt-rating.readonly", "只读展示，渲染 img 角色不响应交互"),
      booleanAttribute("matt-rating.disabled", "禁用：不交互且表单不提交"),
      stringAttribute("matt-rating.name", "表单字段名；可交互时同步隐藏 input"),
    ],
    sourceFiles: ["rating.ts"],
    accessibility: [
      "可交互态输出 slider 角色与 aria-valuenow/valuetext；方向键按 step 步进，Home/End 跳到两端。",
      "只读态渲染 img 角色并以 aria-label 携带分值文本。",
    ],
    interaction: {
      eventName: "matt-change",
      readout: "event.detail.value",
    },
  },
} satisfies Record<string, KernelComponentDoc>;
