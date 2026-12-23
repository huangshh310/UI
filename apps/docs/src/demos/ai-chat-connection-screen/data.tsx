/**
 * AiChatConnectionScreen 展示站示例共用数据。
 */
import type { AiChatConnectionData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const CONNECTION_SCREEN_SAMPLE_DATA: AiChatConnectionData = {
  connectionName: "工单同步连接器",
  connectorType: "Webhook / OAuth 2.0",
  endpoint: "https://sync.nova.example/v2/hooks",
  lastCheckedAt: "2 分钟前",
  diagnosisSummary: "发现凭据过期与写入作用域缺失，需完成修复并全部重测通过后保存配置。",
  messages: [
    {
      id: "conn-m1",
      role: "user",
      author: "林澈",
      timestamp: "14:02",
      content: "工单同步任务持续返回 401/403，帮我逐步排查连接问题并修复。",
    },
    {
      id: "conn-m2",
      role: "assistant",
      author: "诊断助手",
      timestamp: "14:03",
      content:
        "出站网络连通正常（TLS 1.3，28 ms）。失败集中在第 2 步令牌过期与第 3 步缺少 tickets:write 作用域，可先执行下方自动轮换修复。",
      repairId: "repair-oauth-rotate",
    },
  ],
  repairs: [
    {
      id: "repair-oauth-rotate",
      title: "轮换 OAuth 访问令牌",
      description: "调用凭据保管库重新签发访问令牌并自动写入连接器鉴权头。",
      targetCheckId: "conn-chk-auth",
      commandHint: "vault.rotate --connector=ticket-sync --ttl=24h",
    },
    {
      id: "repair-grant-scope",
      title: "补充工单写入权限范围",
      description: "向服务主体追加 tickets:write 最小必要权限作用域。",
      targetCheckId: "conn-chk-scope",
      commandHint: "iam.grant --principal=sync-bot --scope=tickets:write",
    },
  ],
  checks: [
    {
      id: "conn-chk-net",
      step: 1,
      title: "网络连通检查",
      description: "验证 DNS 解析、出站白名单与 TLS 握手耗时",
      status: "passed",
      latencyMs: 28,
      detail: "TLS 1.3 握手成功 · HTTP 200 OK",
    },
    {
      id: "conn-chk-auth",
      step: 2,
      title: "凭据鉴权校验",
      description: "核验访问令牌签名与有效期",
      status: "failed",
      latencyMs: 41,
      detail: "401 Unauthorized · 访问令牌已于 13:50 过期",
      repairId: "repair-oauth-rotate",
    },
    {
      id: "conn-chk-scope",
      step: 3,
      title: "权限范围核验",
      description: "核对同步任务所需的最小读写权限集合",
      status: "failed",
      latencyMs: 36,
      detail: "403 Forbidden · 缺少 tickets:write 权限范围",
      repairId: "repair-grant-scope",
    },
    {
      id: "conn-chk-webhook",
      step: 4,
      title: "回调连通测试",
      description: "发送签名探测事件并等待目标端点 2xx 应答",
      status: "pending",
      detail: "待上游鉴权与权限通过后执行单步重测",
    },
  ],
  quickPrompts: ["导出完整诊断报告", "核对出站 IP 白名单"],
};

export interface RawConnectorHealth {
  name: string;
  protocol: string;
  url: string;
  probes: { key: string; label: string; ok: boolean; ms: number; note: string }[];
}

export const RAW_CONNECTOR_HEALTH: RawConnectorHealth = {
  name: "指标上报采集通道",
  protocol: "HTTPS / mTLS",
  url: "https://metrics.atlas.example/ingest",
  probes: [
    { key: "p-dns", label: "域名与连通性探测", ok: true, ms: 14, note: "连接正常" },
    { key: "p-cert", label: "双向证书有效期核验", ok: true, ms: 19, note: "证书剩余 86 天" },
    { key: "p-write", label: "写入接口探活", ok: true, ms: 24, note: "返回 202 Accepted" },
  ],
};
