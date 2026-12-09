"use client";

import { Accordion } from "@matt-ui/ui";
import { Lock, ShieldCheck, Webhook } from "lucide-react";

export default function AccordionDisabledDemo() {
  return (
    <div className="w-full max-w-md">
      <Accordion
        variant="separated"
        defaultValue={["webhook"]}
        items={[
          {
            value: "webhook",
            title: "Webhook 事件订阅",
            subtitle: "构建完成与审核变更实时回调",
            icon: <Webhook className="size-3.5" />,
            badge: "已启用",
            content: "支持配置最多 10 个 HTTPS 端点，内置签名校验与指数退避重试。",
          },
          {
            value: "ip-allowlist",
            title: "IP 白名单与专有网关",
            subtitle: "仅企业版工作区可配置",
            icon: <Lock className="size-3.5" />,
            badge: "已锁定",
            disabled: true,
            content: "升级至企业版后可限制控制台与 API 的来源网段。",
          },
          {
            value: "compliance",
            title: "数据驻留与加密密钥",
            subtitle: "托管 KMS 自动轮换",
            icon: <ShieldCheck className="size-3.5" />,
            content: "所有静态存储均启用 AES-256 加密，并可按区域固定数据副本位置。",
          },
        ]}
      />
    </div>
  );
}
