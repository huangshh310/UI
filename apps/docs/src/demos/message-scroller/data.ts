export interface Turn {
  id: string;
  role: "user" | "assistant";
  text: string;
}

export interface HistoryItem {
  id: number;
  role: "user" | "assistant";
  text: string;
}

export const THREAD: Turn[] = [
  { id: "t1", role: "user", text: "帮我梳理一下这周灰度发布的观察重点。" },
  {
    id: "t2",
    role: "assistant",
    text: "建议按三条线观察：一是核心转化漏斗的注册到激活转化，二是服务端 P95 延迟与错误率的分端对比，三是客服工单里关于新交互的反馈聚类。灰度前 48 小时重点盯错误率，之后再读漏斗。",
  },
  { id: "t3", role: "user", text: "错误率告警阈值定多少合适？" },
  {
    id: "t4",
    role: "assistant",
    text: "对照组基线是 0.31%，建议灰度组超过 0.6% 连续 10 分钟就触发回滚预案评审，超过 1% 直接自动暂停放量。阈值太松会漏掉慢性回归。",
  },
  { id: "t5", role: "user", text: "漏斗数据看板按什么维度切片？" },
  {
    id: "t6",
    role: "assistant",
    text: "至少按平台（iOS/Android/Web）、新老用户、渠道来源三维切片。注意灰度组样本量还小的时候别看单日波动，用三日滚动均值判断趋势更稳。",
  },
  { id: "t7", role: "user", text: "客服反馈聚类用什么口径归并？" },
  {
    id: "t8",
    role: "assistant",
    text: "按用户意图归并而不是按关键词。比如「找不到导出入口」「导出按钮去哪了」同属导航迷失类。每天收敛一次 Top5 意图，连续两天上榜的意图直接进入修复排期。",
  },
  { id: "t9", role: "user", text: "周五全量前还需要补哪些检查？" },
  {
    id: "t10",
    role: "assistant",
    text: "三件事：灰度组与对照组的留存差是否收敛到噪声范围内、回滚预案是否做过一次演练、以及全量公告文案是否准备好。建议周四下午开 30 分钟评审会做最终确认。",
  },
];

export const FULL_REPLY =
  "这次发布阻塞的直接原因是结算服务的库存扣减链路在高峰期出现行锁竞争。拆解下来有三处可以立刻动手：第一，把批量扣减按仓库维度分片，把单行热点拆成多个库存桶，这是收益最大的一步；第二，把确认订单的同步调用改成事件驱动，支付侧只依赖最终一致性，能削掉峰值期 40% 的写放大；第三，给库存服务单独上一组只读副本，把查询流量从主库剥离。中期还值得评估的是引入库存预占机制，用软预留代替硬扣减，超卖防护交给对账任务兜底。如果只能先做一件，优先做分片，改造范围小且不需要上下游配合。";

export const TOTAL_PAGES = 4;
export const PAGE_SIZE = 4;

export const buildHistoryBatch = (page: number): HistoryItem[] =>
  Array.from({ length: PAGE_SIZE }, (_, index) => {
    const id = page * PAGE_SIZE + index;
    return {
      id,
      role: id % 2 === 0 ? "user" : "assistant",
      text:
        id % 2 === 0
          ? `第 ${id + 1} 条提问：增量同步任务在凌晨窗口为什么会偶发延迟？`
          : `第 ${id + 1} 条回复：凌晨延迟通常来自备份任务抢占了 I/O，建议把同步窗口后移 40 分钟并给 binlog 拉取单独的带宽配额，历史数据回放期间再降低并发度。`,
    };
  });
