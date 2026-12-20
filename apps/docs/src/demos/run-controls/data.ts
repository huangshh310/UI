import type { RunAgent, RunQueueItem, RunStatus, RunSteer } from "@matt-ui/motion";

export const PLANNER_AGENT: RunAgent = { id: "trip-planner", name: "行程助手" };

export const SQL_AGENT: RunAgent = { id: "sql-agent", name: "SQL 诊断代理" };

export const FULL_ANSWER =
  "第一天：从杨公堤与茅家埠出发，避开断桥人流，午后到龙井村品春茶。\n\n第二天：上午逛良渚古城遗址公园，傍晚回到小河直街晚餐与散步。\n\n第三天：乘高铁一日往返乌镇西栅，重点看水上集市与染坊。\n\n第四天：留给法喜寺与南宋御街，顺路带些现烤桂花糕返程。";

export const FOLLOWUP_ANSWER =
  "三月杭州多阵雨，建议携带折叠伞、轻便防风外套与防滑徒步鞋，室内备选可优先安排中国丝绸博物馆与浙江美术馆。";

export interface DemoTurnState {
  prompt?: string;
  target: string;
  cursor: number;
  status: RunStatus;
  steers: RunSteer[];
  took: number;
}

export const INITIAL_TURN: DemoTurnState = {
  prompt: "规划三月杭州四日游，偏爱美食与冷门步道，安排一天周边短途。",
  target: FULL_ANSWER,
  cursor: 28,
  status: "running",
  steers: [],
  took: 0,
};

export const INITIAL_QUEUE: RunQueueItem[] = [{ id: "q-pack", text: "补充三月雨季行李清单" }];

export const CLASSIC_PROMPT = "分析订单列表接口 P99 升高的原因并给出索引方案";

export const CLASSIC_ANSWER =
  "已定位订单查询慢的根因：列表接口缺少 (tenant_id, status, created_at DESC) 联合覆盖索引，导致全表排序耗时 1.4s。";

export const CLASSIC_QUEUE: RunQueueItem[] = [{ id: "c1", text: "生成线上无锁建索引迁移脚本" }];
