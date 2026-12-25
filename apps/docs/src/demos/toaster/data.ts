import type { ToasterSeedItem } from "@matt-ui/motion";

export const HERO_INITIAL_TOASTS: readonly ToasterSeedItem[] = [
  {
    id: "hero-uploaded",
    type: "success",
    title: "报告已上传",
    description: "已共享给财务部 4 位成员",
    duration: 24000,
  },
  {
    id: "hero-draft",
    type: "default",
    title: "草稿已自动保存",
    description: "版本 v14 · 已同步至云端文档库",
    duration: 24000,
  },
  {
    id: "hero-review",
    type: "info",
    title: "收到 2 条审阅批注",
    description: "预算汇总表待财务负责人确认",
    duration: 24000,
  },
];

export const CLASSIC_INITIAL_TOASTS: readonly ToasterSeedItem[] = [
  {
    id: "classic-deploy",
    type: "info",
    title: "生产集群发布排队中",
    description: "批次 #204 · 华东一区对象存储网关",
    duration: 24000,
  },
  {
    id: "classic-snapshot",
    type: "success",
    title: "配置快照已归档",
    description: "已保存回滚点 release-2026-12",
    duration: 24000,
  },
];

export const BUILDS_INITIAL_TOASTS: readonly ToasterSeedItem[] = [
  {
    id: "builds-ci",
    type: "success",
    title: "主干构建已通过",
    description: "38 项端到端回归测试全部通过",
    duration: 24000,
  },
];

export const BILLING_INITIAL_TOASTS: readonly ToasterSeedItem[] = [
  {
    id: "billing-invoice",
    type: "info",
    title: "月度结算单已生成",
    description: "对象存储网关与计算额度已核对",
    duration: 24000,
  },
];

export function waitDemo(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export async function runUploadReport(): Promise<number> {
  await waitDemo(900);
  return 4;
}

export async function runCloudSync(): Promise<never> {
  await waitDemo(900);
  throw new Error("对象存储网关连接超时，请稍后重试");
}
