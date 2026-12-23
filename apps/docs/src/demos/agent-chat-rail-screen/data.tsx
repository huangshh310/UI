/**
 * AgentChatRailScreen 展示站示例共用数据。
 */
import type { AgentChatRailData } from "@matt-ui/screens";
import { BookOpen, Code2, Compass, Layers, ShieldCheck } from "lucide-react";

export { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export const AGENT_CHAT_RAIL_SAMPLE_DATA: AgentChatRailData = {
  workspaceName: "架构与检索研究台",
  railItems: [
    { id: "research", label: "深度研究", icon: <Compass className="size-4" />, badgeCount: 2 },
    { id: "codebase", label: "代码剖析", icon: <Code2 className="size-4" /> },
    { id: "library", label: "知识文献", icon: <BookOpen className="size-4" /> },
    { id: "architecture", label: "架构视图", icon: <Layers className="size-4" /> },
    { id: "compliance", label: "安全审查", icon: <ShieldCheck className="size-4" /> },
  ],
  projects: [
    {
      id: "proj-retrieval",
      name: "检索内核优化",
      monogram: "RK",
      summary: "混合召回与低延迟重排",
      sessionCount: 6,
    },
    {
      id: "proj-runtime",
      name: "隔离沙箱运行时",
      monogram: "SR",
      summary: "容器冷启动与资源配额",
      sessionCount: 4,
    },
    {
      id: "proj-audit",
      name: "合规审计手册",
      monogram: "CA",
      summary: "外链策略与权限最小化",
      sessionCount: 3,
    },
  ],
  sessions: [
    {
      id: "sess-latency",
      projectId: "proj-retrieval",
      title: "混合召回 P99 尾部延迟排查",
      preview: "对比倒排与向量召回在 1200 QPS 下的特征拉取耗时",
      updatedAt: "10:28",
      pinned: true,
      citationCount: 3,
    },
    {
      id: "sess-index",
      projectId: "proj-retrieval",
      title: "增量索引分片合并策略评估",
      preview: "对比后台合并窗口对写放大与读取抖动的影响",
      updatedAt: "昨天",
      citationCount: 2,
    },
    {
      id: "sess-coldstart",
      projectId: "proj-runtime",
      title: "沙箱镜像预热与内存快照方案",
      preview: "将冷启动从 940ms 降至 180ms 内的实践清单",
      updatedAt: "周二",
      pinned: true,
      citationCount: 2,
    },
    {
      id: "sess-link-policy",
      projectId: "proj-audit",
      title: "外链协议白名单与内容安全策略",
      preview: "统一前端与服务端跳转校验边界",
      updatedAt: "周一",
      citationCount: 1,
    },
  ],
  messages: [
    {
      id: "msg-1",
      sessionId: "sess-latency",
      role: "user",
      content:
        "近期混合召回 P99 延迟从 68ms 升高到 142ms，请结合压测报告与架构文档定位根因并给出分阶段改造建议。",
      timestamp: "10:24",
    },
    {
      id: "msg-2",
      sessionId: "sess-latency",
      role: "assistant",
      content:
        "结合近期压测剖析与索引服务日志，尾部延迟上升主要由两处串行开销叠加造成：\n1. 二次重排阶段对 Top-80 候选文档逐条回源查询特征存储，在高峰并发下触发连接池排队；\n2. 热点查询改写结果未写入本地二级缓存，导致冷分片重复计算向量相似度。\n\n建议优先上线批量特征拉取接口（预计降低 P99 约 48ms），随后补齐按查询指纹分桶的本地 LRU 缓存。",
      timestamp: "10:25",
      citations: [
        { sourceId: "src-1", index: 1, label: "Q4 检索压测基线", domain: "docs.nova.example" },
        { sourceId: "src-2", index: 2, label: "重排特征存储剖析", domain: "wiki.nova.example" },
        {
          sourceId: "src-3",
          index: 3,
          label: "多级缓存命中率周报",
          domain: "metrics.nova.example",
        },
      ],
    },
  ],
  findings: [
    {
      id: "find-1",
      title: "重排特征串行拉取占总耗时 62%",
      summary: "将单条 RPC 改为 32 条批量聚合可显著消除连接池等待。",
      tag: "根因确认",
      tone: "warning",
      sourceId: "src-2",
    },
    {
      id: "find-2",
      title: "热点查询缓存命中率下降 14%",
      summary: "分片扩容后哈希路由变更导致本地缓存失效率升高。",
      tag: "缓存抖动",
      tone: "primary",
      sourceId: "src-3",
    },
  ],
  sources: [
    {
      id: "src-1",
      index: 1,
      title: "Q4 混合检索延迟压测基线报告",
      domain: "docs.nova.example",
      excerpt:
        "当并发请求突破 1200 QPS 后，P50 保持在 29ms，但 P99 由 68ms 快速攀升至 142ms，火焰图显示 60% 以上等待集中在重排特征客户端。",
      publishedAt: "2026-12-18",
      relevanceScore: 96,
      href: "https://docs.nova.example/retrieval-p99-report",
      highlights: ["1200 QPS", "P99 142ms", "火焰图剖析"],
    },
    {
      id: "src-2",
      index: 2,
      title: "重排特征存储客户端调用剖析",
      domain: "wiki.nova.example",
      excerpt:
        "当前重排器对每篇候选文档发起独立特征查询，未启用 BatchGet 管线。压测模拟显示合并为单次批量请求后，尾部延迟可稳定回落至 82ms 以内。",
      publishedAt: "2026-12-16",
      relevanceScore: 93,
      href: "https://wiki.nova.example/rerank-batch-get",
      highlights: ["BatchGet", "连接池排队"],
    },
    {
      id: "src-3",
      index: 3,
      title: "多级查询缓存命中率与分片路由周报",
      domain: "metrics.nova.example",
      excerpt:
        "引入一致性哈希虚拟节点后，扩容期间热点查询指纹的本地缓存保留率可从 71% 提升至 92%，有效平抑冷分片回源流量。",
      publishedAt: "2026-12-12",
      relevanceScore: 87,
      href: "https://metrics.nova.example/cache-routing-weekly",
      highlights: ["一致性哈希", "二级缓存"],
    },
  ],
  suggestedPrompts: ["生成 BatchGet 接口改造的风险检查表", "估算引入本地 LRU 缓存后的内存占用"],
};

export interface RawResearchDeskPayload {
  deskTitle: string;
  topicName: string;
  threadTitle: string;
  question: string;
  answer: string;
  refs: { key: string; name: string; host: string; quote: string; url: string; score: number }[];
}

export const RAW_RESEARCH_DESK_PAYLOAD: RawResearchDeskPayload = {
  deskTitle: "Atlas 工程研究台",
  topicName: "边缘网关可观测性",
  threadTitle: "采样率自适应调优方案",
  question: "如何在控制存储成本的同时保留全部慢请求追踪链路？",
  answer: "采用尾部采样策略：正常请求按 5% 采样，延迟超过 300ms 或状态码 >= 500 的链路 100% 留存。",
  refs: [
    {
      key: "r-1",
      name: "尾部采样架构设计说明",
      host: "docs.atlas.example",
      quote: "在网关汇聚层引入 15 秒滑动缓冲窗口，可在完整收集 Span 后再执行异常保留判定。",
      url: "https://docs.atlas.example/tail-sampling",
      score: 94,
    },
  ],
};
