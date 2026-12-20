import type { AiSurfaceAgentProps } from "@matt-ui/ui";

export const REVIEW_VIEW: NonNullable<AiSurfaceAgentProps["uischema"]> = {
  main: [
    {
      kind: "tool-call",
      toolName: "inspect_gateway_timeout",
      provider: "ClusterOps",
      status: "done",
      durationLabel: "96ms",
      summary: "检测到上游连接超时配置偏低，已生成补丁与变更请求",
    },
    {
      kind: "diff",
      fileName: "config/upstream.yaml",
      summary: "提升网关上游读写超时阈值",
      language: "yaml",
      applyActionId: "apply-upstream-diff",
      lines: [
        { id: "d1", lineNumber: 12, type: "context", content: "upstream:" },
        { id: "d2", lineNumber: 13, type: "remove", content: "  readTimeoutMs: 1200" },
        { id: "d3", lineNumber: 13, type: "add", content: "  readTimeoutMs: 5000" },
      ],
    },
    {
      kind: "approval",
      title: "热更新生产网关配置",
      description: "将变更推送至 12 个边缘入口实例并执行平滑重载。",
      agentName: "ops-agent",
      workingDir: "~/infra/gateway",
      command: "ctl gateway reload --config config/upstream.yaml",
      riskLevel: "medium",
      approveActionId: "approve-reload",
      rejectActionId: "reject-reload",
      approvalOptions: [
        { id: "canary-first", label: "先灰度单节点验证（推荐）" },
        { id: "all-nodes", label: "立即全量下发全部实例" },
      ],
    },
  ],
};

export const WORKSPACE_VIEW: NonNullable<AiSurfaceAgentProps["uischema"]> = {
  main: [
    {
      kind: "artifact",
      title: "自适应限流中间件",
      artifactType: "code",
      language: "ts",
      versionLabel: "v2 · 生产候选",
      summary: "基于令牌桶与实时队列水位动态调节并发预算。",
      content: [
        "export interface RatePolicy {",
        "  burst: number;",
        "  sustainedRps: number;",
        "}",
        "",
        "export const defaultPolicy: RatePolicy = {",
        "  burst: 240,",
        "  sustainedRps: 120,",
        "};",
      ].join("\n"),
    },
    {
      kind: "citation",
      index: 1,
      title: "边缘流量治理技术规范",
      domain: "handbook.internal",
      snippet: "突发容量建议配置为稳态吞吐量的 2 倍，以吸收瞬时重连毛刺。",
    },
  ],
  dock: {
    kind: "tree",
    title: "关联服务模块",
    selectActionId: "select-module",
    items: [
      {
        id: "gateway",
        label: "gateway-core",
        children: [
          { id: "limiter.ts", label: "limiter.ts", badge: "已更新" },
          { id: "metrics.ts", label: "metrics.ts" },
        ],
      },
      { id: "shared-types", label: "shared-types" },
    ],
  },
};

export const UPGRADE_SCHEMA: NonNullable<AiSurfaceAgentProps["schema"]> = {
  properties: {
    zone: {
      type: "string",
      title: "调度可用区",
      default: "ap-east-1",
      oneOf: [
        { value: "ap-east-1", label: "亚太东一区", description: "低延迟主集群" },
        { value: "ap-south-1", label: "亚太南一区", description: "灾备热备集群" },
        { value: "eu-central-1", label: "欧洲中一区", description: "合规独立集群" },
      ],
    },
  },
};

export const UPGRADE_VIEW: NonNullable<AiSurfaceAgentProps["uischema"]> = {
  main: [
    {
      kind: "control",
      scope: "#/properties/zone",
      controlType: "combobox",
      placeholder: "搜索目标可用区…",
    },
    {
      kind: "table",
      title: "在线工作节点",
      description: "声明 searchable 或 sortable 后自动由 rank 5 DataTable 接管渲染",
      searchable: true,
      rowActionId: "inspect-worker",
      columns: [
        { key: "host", header: "主机标识", cellKind: "mono", sortable: true },
        { key: "load", header: "负载水位", cellKind: "meter" },
        { key: "status", header: "状态", cellKind: "badge" },
      ],
      rows: [
        { id: "w1", host: "worker-ap-01", load: 42, status: "Healthy" },
        { id: "w2", host: "worker-ap-02", load: 78, status: "Busy" },
        { id: "w3", host: "worker-eu-01", load: 31, status: "Healthy" },
      ],
    },
  ],
};
