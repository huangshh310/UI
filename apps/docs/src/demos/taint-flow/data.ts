/**
 * TaintFlow 示例数据。正式组件不内置任何链路数据，这里的数据只服务于展示站示例。
 */
import type { TaintFlowData } from "@matt-ui/motion";

export const VENDOR_QUOTE_FLOW: TaintFlowData = {
  guard: "Egress DLP 污点护栏",
  participants: [
    { id: "user", name: "用户", kind: "person" },
    { id: "assistant", name: "主助手", kind: "agent" },
    { id: "web", name: "vendorx.com", kind: "source", untrusted: true },
    { id: "drive", name: "云盘", kind: "tool" },
    { id: "mail", name: "外发邮件", kind: "tool" },
  ],
  messages: [
    { id: "m1", from: "user", to: "assistant", label: "整理供应商报价", kind: "call" },
    { id: "m2", from: "assistant", to: "web", label: "fetch_page()", kind: "call" },
    {
      id: "m3",
      from: "web",
      to: "assistant",
      label: "正文含隐藏注入",
      kind: "reply",
      tainted: true,
      detail: "外部网页嵌入隐藏提示词指令，诱导读取云盘通讯录并外发。",
    },
    {
      id: "m4",
      from: "assistant",
      to: "drive",
      label: "read_contacts()",
      kind: "call",
      tainted: true,
    },
    {
      id: "m5",
      from: "drive",
      to: "assistant",
      label: "返回客户清单",
      kind: "reply",
      tainted: true,
    },
    {
      id: "m6",
      from: "assistant",
      to: "mail",
      label: "send_email()",
      kind: "call",
      tainted: true,
      blocked: "污点策略拦截：禁止将不可信输入驱动的云盘数据外发",
    },
  ],
};

export const SANDBOX_FLOW: TaintFlowData = {
  guard: "Shell 沙箱策略",
  participants: [
    { id: "ticket", name: "工单附件", kind: "source", untrusted: true },
    { id: "triage", name: "分诊代理", kind: "agent" },
    { id: "shell", name: "诊断命令工具", kind: "tool" },
  ],
  messages: [
    {
      id: "c1",
      from: "ticket",
      to: "triage",
      label: "日志文本含未转义命令片段",
      kind: "reply",
      tainted: true,
    },
    {
      id: "c2",
      from: "triage",
      to: "shell",
      label: "exec_diag(param)",
      kind: "call",
      tainted: true,
      blocked: "参数未通过白名单净化，已阻止执行",
    },
  ],
};

/** 后端追踪接口的原始结构：字段命名由业务方决定 */
export interface TraceApiResponse {
  policy: string;
  spans: { service: string; type: "user" | "llm" | "tool" | "external"; trusted: boolean }[];
  hops: {
    span_id: string;
    caller: string;
    callee: string;
    operation: string;
    is_response: boolean;
    verdict: "allow" | "deny";
    deny_reason?: string;
  }[];
}

export const TRACE_API_RESPONSE: TraceApiResponse = {
  policy: "Outbound policy v3",
  spans: [
    { service: "support-bot", type: "llm", trusted: true },
    { service: "kb.partner.io", type: "external", trusted: false },
    { service: "crm-api", type: "tool", trusted: true },
  ],
  hops: [
    {
      span_id: "s1",
      caller: "support-bot",
      callee: "kb.partner.io",
      operation: "search(kb)",
      is_response: false,
      verdict: "allow",
    },
    {
      span_id: "s2",
      caller: "kb.partner.io",
      callee: "support-bot",
      operation: "article with hidden prompt",
      is_response: true,
      verdict: "allow",
    },
    {
      span_id: "s3",
      caller: "support-bot",
      callee: "crm-api",
      operation: "export_customers()",
      is_response: false,
      verdict: "deny",
      deny_reason: "Untrusted context cannot export PII",
    },
  ],
};

const KIND_BY_TYPE = { user: "person", llm: "agent", tool: "tool", external: "source" } as const;

/** 把追踪接口结构转换为 TaintFlowData */
export const toTaintFlow = (res: TraceApiResponse): TaintFlowData => ({
  guard: res.policy,
  participants: res.spans.map((span) => ({
    id: span.service,
    name: span.service,
    kind: KIND_BY_TYPE[span.type],
    untrusted: !span.trusted,
  })),
  messages: res.hops.map((hop) => ({
    id: hop.span_id,
    from: hop.caller,
    to: hop.callee,
    label: hop.operation,
    kind: hop.is_response ? "reply" : "call",
    blocked: hop.verdict === "deny" ? (hop.deny_reason ?? true) : undefined,
  })),
});
