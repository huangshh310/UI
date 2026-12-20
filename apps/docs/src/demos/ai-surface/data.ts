import type { SurfaceDataSchema, SurfacePatch, SurfaceView } from "@matt-ui/ui";

export const INITIAL_ROLLOUT_VIEW: SurfaceView = {
  main: {
    kind: "card",
    key: "rollout",
    head: { title: "边缘网关灰度发布", description: "亚太一区生产集群", status: "running" },
    end: { kind: "badge", key: "phase", label: "阶段 1 / 3", tone: "signal" },
    children: [
      {
        kind: "stats",
        key: "metrics",
        items: [
          { label: "请求成功率", value: "99.94%", tone: "success" },
          { label: "P95 延迟", value: "42ms" },
        ],
      },
      {
        kind: "progress",
        key: "traffic",
        label: "流量切分权重",
        value: 25,
        valueLabel: "25%",
        tone: "signal",
      },
      {
        kind: "table",
        key: "pods",
        columns: [
          { key: "pod", header: "实例节点", cellKind: "mono" },
          { key: "state", header: "健康状态", cellKind: "badge" },
        ],
        rows: [{ pod: "edge-gw-01", state: "Ready" }],
      },
    ],
  },
  dock: {
    kind: "kv",
    key: "env",
    items: [
      { label: "目标版本", value: "v2.8.0", mono: true },
      { label: "守护策略", value: "自动熔断开启" },
    ],
  },
};

export const ROLLOUT_PATCH_STEPS: SurfacePatch[][] = [
  [
    {
      op: "mergeProps",
      targetId: "main.rollout.traffic",
      patch: { value: 65, valueLabel: "65%" },
    },
    {
      op: "appendItems",
      targetId: "main.rollout.pods",
      items: [{ pod: "edge-gw-02", state: "Ready" }],
    },
  ],
  [
    {
      op: "mergeProps",
      targetId: "main.rollout.end",
      patch: { label: "全量就绪", tone: "success" },
    },
    {
      op: "mergeProps",
      targetId: "main.rollout",
      patch: {
        head: { title: "边缘网关灰度发布", description: "全部实例已完成健康检查", status: "done" },
      },
    },
    {
      op: "mergeProps",
      targetId: "main.rollout.traffic",
      patch: { value: 100, valueLabel: "100%", tone: "success" },
    },
    {
      op: "appendItems",
      targetId: "main.rollout.pods",
      items: [{ pod: "edge-gw-03", state: "Ready" }],
    },
  ],
];

export const DEPLOY_SCHEMA: SurfaceDataSchema = {
  required: ["service", "replicas"],
  properties: {
    service: {
      type: "string",
      title: "目标服务名",
      minLength: 3,
      default: "core-api",
    },
    replicas: {
      type: "integer",
      title: "扩容副本数",
      minimum: 1,
      maximum: 16,
      default: 4,
    },
    strategy: {
      type: "string",
      title: "发布策略",
      default: "canary",
      oneOf: [
        { value: "canary", label: "金丝雀渐进切流", badge: "推荐" },
        { value: "rolling", label: "滚动批次替换" },
      ],
    },
    autoRollback: {
      type: "boolean",
      title: "错误率超阈值时自动回滚",
      default: true,
    },
    rollbackWindow: {
      type: "integer",
      title: "回滚观察窗口（分钟）",
      minimum: 1,
      maximum: 60,
      default: 5,
    },
  },
};

export const DEPLOY_VIEW: SurfaceView = {
  main: {
    kind: "card",
    head: { title: "生产容量变更确认", description: "智能体在执行扩容前请求确认关键运行参数" },
    foot: {
      kind: "actions",
      items: [
        { kind: "button", actionId: "cancel-scale", label: "放弃变更", intent: "cancel" },
        { kind: "button", actionId: "confirm-scale", label: "确认并提交", intent: "submit" },
      ],
    },
    children: [
      {
        kind: "grid",
        columns: 2,
        children: [
          { kind: "control", scope: "#/properties/service" },
          { kind: "control", scope: "#/properties/replicas" },
        ],
      },
      { kind: "control", scope: "#/properties/strategy", controlType: "radio" },
      { kind: "control", scope: "#/properties/autoRollback" },
      {
        kind: "control",
        scope: "#/properties/rollbackWindow",
        rule: {
          effect: "SHOW",
          condition: { scope: "#/properties/autoRollback", eq: true },
        },
      },
    ],
  },
};

export const PRIORITY_LEVELS = [
  { value: "p0", label: "P0 紧急阻断", hint: "5 分钟内响应" },
  { value: "p1", label: "P1 核心降级", hint: "30 分钟内响应" },
  { value: "p2", label: "P2 常规巡检", hint: "下一迭代处理" },
] as const;

export const CUSTOM_RANK_SCHEMA: SurfaceDataSchema = {
  properties: {
    priority: {
      type: "string",
      title: "故障响应等级",
      default: "p1",
      oneOf: [
        { value: "p0", label: "P0 紧急阻断" },
        { value: "p1", label: "P1 核心降级" },
        { value: "p2", label: "P2 常规巡检" },
      ],
    },
  },
};

export const CUSTOM_RANK_VIEW: SurfaceView = {
  main: {
    kind: "card",
    head: { title: "值班告警分派单", description: "同一语义协议按注册表分值动态切换控件形态" },
    children: [
      { kind: "control", scope: "#/properties/priority", label: "故障响应等级" },
      { kind: "x-slo-meter", status: "done", props: { slo: "99.99% 可用性预算" } },
    ],
  },
};

export const SURFACE_PROMPT_CONTRACT = `你是结构化界面生成助手。请仅输出符合 SurfaceView 契约的 JSON（禁止输出 HTML、className 或内联样式）：
1. 顶层分区：{ "title"?: string, "main": SurfaceNode | SurfaceNode[], "dock"?: SurfaceNode | SurfaceNode[], "layer"?: SurfaceNode | SurfaceNode[] }
2. 容器节点：stack | grid | card (含 head/end/foot/children) | group | tabs
3. 展示节点：text | kv | stats | badge | progress | table | code | alert | empty
4. 交互节点：control (通过 scope: "#/properties/<field>" 绑定 schema) | button (intent: "submit"|"cancel"|"primary"|"outline") | actions
5. 智能体扩展：approval | diff | tool-call | artifact | citation | tree
6. 语义信号：使用 tone ("neutral"|"signal"|"success"|"warning"|"danger"|"info") 与 status ("idle"|"pending"|"running"|"done"|"error"|"cancelled") 表达状态。
7. 流式增量更新时输出 SurfacePatch[]：支持 replace / mergeProps / appendItems / remove，targetId 取自路径派生 ID（如 "main.rollout.traffic"）。`;

export const FALLBACK_SCHEMA: SurfaceDataSchema = {
  properties: {
    note: { type: "string", title: "巡检备注", default: "核心链路延迟平稳" },
  },
};

export const FALLBACK_VIEW: SurfaceView = {
  title: "每日稳定性摘要",
  main: {
    kind: "card",
    key: "digest",
    head: { title: "网关健康巡检", status: "done" },
    children: [
      {
        kind: "kv",
        items: [
          { label: "可用率", value: "99.99%" },
          { label: "错误预算剩余", value: "94.2%" },
        ],
      },
      { kind: "control", scope: "#/properties/note", label: "巡检备注" },
    ],
  },
};
