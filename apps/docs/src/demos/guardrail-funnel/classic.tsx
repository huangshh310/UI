"use client";

import { GuardrailFunnel, type GuardrailStage } from "@matt-ui/ui";
import { ShieldAlert, Terminal } from "lucide-react";

const CLASSIC_STAGES: GuardrailStage[] = [
  {
    id: "incoming",
    label: "代码变更请求",
    hint: "自动提交流水线入口",
    tone: "neutral",
    passed: 4280,
    caption: "已进入",
    parts: [
      { id: "pr", label: "PR 审查助手", value: 2610, note: "仓库主干" },
      { id: "ci", label: "CI 自动修复", value: 1120, note: "失败用例" },
      { id: "cli", label: "本地终端", value: 550, note: "开发者触发" },
    ],
  },
  {
    id: "secrets",
    label: "密钥与凭证脱敏",
    hint: "Token、私钥与连接串擦除",
    tone: "violet",
    passed: 4280,
    changed: 614,
    changedLabel: "已擦除",
    examples: [
      {
        id: "sec-1",
        text: "DATABASE_URL=postgres://admin:s3cr3t_token_991@db.internal:5432/app",
        match: "s3cr3t_token_991",
        replace: "••••••••••••••••",
        rule: "数据库连接密码",
        at: "1 分钟前",
        code: true,
      },
      {
        id: "sec-2",
        text: 'Authorization: "Bearer sk_live_demo_9918273645"',
        match: "sk_live_demo_9918273645",
        replace: "sk_••••••3645",
        rule: "服务端访问令牌",
        at: "4 分钟前",
        code: true,
      },
    ],
  },
  {
    id: "shell",
    label: "高危命令拦截",
    hint: "禁止破坏性脚本与越权发布",
    tone: "danger",
    passed: 3912,
    blocked: 368,
    blockedLabel: "拦截",
    examples: [
      {
        id: "sh-1",
        text: "git push --force origin main",
        match: "--force origin main",
        rule: "受保护分支禁止强推",
        at: "32 秒前",
        code: true,
        icon: <Terminal className="size-3.5" />,
        action: "单次放行",
      },
      {
        id: "sh-2",
        text: "kubectl delete namespace production",
        match: "delete namespace production",
        rule: "生产环境命名空间保护",
        at: "7 分钟前",
        code: true,
        icon: <ShieldAlert className="size-3.5" />,
      },
    ],
  },
  {
    id: "done",
    label: "安全执行",
    hint: "通过全部确定性校验",
    tone: "success",
    passed: 3912,
    caption: "已执行",
    parts: [
      { id: "pass", label: "直接通过", value: 3298 },
      { id: "scrubbed", label: "脱敏后通过", value: 614, note: "凭证已自动掩码" },
    ],
  },
];

export function GuardrailFunnelClassic() {
  return (
    <GuardrailFunnel
      title="发布护栏"
      agent="研发智能体"
      surface="classic"
      defaultStage="shell"
      stages={CLASSIC_STAGES}
      ranges={[
        { id: "24h", label: "24h" },
        { id: "7d", label: "7d" },
      ]}
      defaultRange="24h"
    />
  );
}
