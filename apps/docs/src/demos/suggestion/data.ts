/**
 * Suggestion 示例数据：空态灵感卡片、回答末尾追问与带置信度的推荐候选。
 */
import type { SuggestionItem } from "@matt-ui/ui";

export const STARTER_SUGGESTIONS: SuggestionItem[] = [
  {
    id: "arch",
    category: "架构",
    label: "设计无框流式对话状态机",
    description: "贴底滚动锚定、消息分支版本树与中断恢复",
    prompt: "请基于复合组件模式设计一套支持贴底滚动锚定与分支版本切换的对话流组件。",
    badge: "⌘1",
  },
  {
    id: "tokens",
    category: "设计系统",
    label: "核对双主题 OKLCH 对比度",
    description: "验证前景、表面与焦点环的 WCAG AA 合规性",
    prompt: "帮我审查浅色与深色主题下的语义色表面阶梯，确保对比度全部不低于 4.5:1。",
    badge: "⌘2",
  },
  {
    id: "agent",
    category: "智能体",
    label: "编排工具轨迹与内联审批",
    description: "合并连续只读查询，对敏感写操作触发护栏确认",
    prompt: "如何把智能体连续多次文件读取折叠成单行轨迹，并在写操作前插入内联审批？",
    badge: "⌘3",
  },
  {
    id: "test",
    category: "测试",
    label: "生成键盘与屏幕阅读器规约",
    description: "覆盖 IME 组合态防误触、方向键导航与 axe 门禁",
    prompt: "请为多模态输入框编写覆盖中文输入法组合态、斜杠命令与无障碍属性的测试用例。",
    badge: "⌘4",
  },
];

export const FOLLOW_UPS: SuggestionItem[] = [
  {
    id: "diff",
    label: "对比复合浮层组件与原生元素的键盘焦点管理",
    description: "聚焦顺序、Escape 退出与 aria-activedescendant 管理",
    badge: "深度",
  },
  {
    id: "perf",
    label: "给出长会话虚拟滚动的最小接入方案",
    description: "在保持贴底锚定的前提下控制 500+ 条消息的 DOM 体积",
    badge: "性能",
  },
  {
    id: "a11y",
    label: "补充高对比度与减弱动效降级检查项",
    description: "验证 prefers-reduced-motion 与浅/深双主题对比度",
    badge: "无障碍",
  },
];

export const RECOMMENDATIONS: SuggestionItem[] = [
  {
    id: "incremental",
    category: "推荐",
    label: "增量同步",
    description: "只传输差异块，峰值带宽预计下降 62%，改动集中在同步服务。",
    badge: "强信号 3/3",
    prompt: "采用增量同步方案，先给出差异块协议与回滚步骤。",
  },
  {
    id: "batch",
    category: "推荐",
    label: "批量合并",
    description: "把 5 分钟窗口内的写入合并，吞吐提升 28%，延迟略微上升。",
    badge: "信号 2/3",
    prompt: "评估批量合并方案的延迟代价与补偿策略。",
  },
  {
    id: "mirror",
    category: "推荐",
    label: "区域镜像",
    description: "按区域就近写入，跨区延迟归零，存储成本翻倍。",
    badge: "信号 1/3",
    prompt: "对比区域镜像方案的存储成本与一致性风险。",
  },
];

/** 后端推荐接口的原始结构，字段命名由业务决定 */
export interface PromptTemplateResponse {
  templates: {
    template_id: string;
    title: string;
    summary: string;
    body: string;
    topic: string;
    hot: boolean;
  }[];
}

export const PROMPT_TEMPLATE_RESPONSE: PromptTemplateResponse = {
  templates: [
    {
      template_id: "t-01",
      title: "总结本周迭代变更",
      summary: "按模块归并合并请求并标注破坏性改动",
      body: "请按模块总结本周合并的变更，单独列出破坏性改动与迁移步骤。",
      topic: "研发",
      hot: true,
    },
    {
      template_id: "t-02",
      title: "撰写发布公告草稿",
      summary: "面向用户的语气，突出三项核心改进",
      body: "请基于本周变更撰写一份面向用户的发布公告，突出三项核心改进。",
      topic: "运营",
      hot: false,
    },
    {
      template_id: "t-03",
      title: "排查慢查询",
      summary: "定位 P95 超过 800ms 的接口与索引缺失",
      body: "请帮我排查 P95 超过 800ms 的接口，并给出索引优化建议。",
      topic: "研发",
      hot: false,
    },
  ],
};
