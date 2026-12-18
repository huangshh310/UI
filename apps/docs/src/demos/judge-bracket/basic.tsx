"use client";

import { JudgeBracket, type Contender, type JudgeVerdict } from "@matt-ui/ui";
import { Claude, Gemini, Grok, OpenAI } from "@lobehub/icons";
import { useEffect, useState } from "react";

const contenders: Contender[] = [
  {
    id: "key",
    name: "支付幂等键",
    icon: <Claude.Color size={14} />,
    meta: "Claude Sonnet · +18 −4 · 3 个文件 · 42/42 通过",
    output:
      "每次结账使用固定的支付标识。请求超时后用同一个标识重试，支付服务会返回首次扣款的结果。\ncharge(order, { key: checkout.id })",
  },
  {
    id: "guard",
    name: "拦截重复请求",
    icon: <OpenAI size={14} />,
    meta: "GPT-5 · +9 −1 · 1 个文件 · 41/42 通过",
    output:
      "在内存中记录进行中的付款请求，重试时复用原来的请求。\nif (pending.has(id)) return pending.get(id)\n未通过：重试请求发给了另一台服务器。",
  },
  {
    id: "lock",
    name: "锁定订单行",
    icon: <Gemini.Color size={14} />,
    meta: "Gemini Pro · +31 −6 · 4 个文件 · 42/42 通过",
    output:
      "发起扣款前先锁定订单，避免两个请求同时付款。\nSELECT id FROM orders WHERE id = $1 FOR UPDATE",
  },
  {
    id: "stop",
    name: "关闭重试",
    icon: <Grok size={14} />,
    meta: "Grok · +2 −14 · 2 个文件 · 39/42 通过",
    output: "支付请求失败后不再自动重试。\nmaxRetries: 0\n未通过：弱网恢复后的 3 个支付用例。",
  },
  {
    id: "event",
    name: "回调去重",
    icon: <Claude.Color size={14} />,
    meta: "Claude Sonnet · +24 −3 · 2 个文件 · 42/42 通过",
    output:
      "记录已处理的支付回调，收到重复事件时直接确认，避免重复发货。\nif (await seen(event.id)) return 200",
  },
  {
    id: "state",
    name: "支付状态机",
    icon: <OpenAI size={14} />,
    meta: "GPT-5 · +95 −17 · 7 个文件 · 42/42 通过",
    output: "新增支付中、已扣款和已撤销状态，在回调时校验订单是否允许切换状态。",
  },
  {
    id: "click",
    name: "按钮防抖",
    icon: <Gemini.Color size={14} />,
    meta: "Gemini Pro · +8 −2 · 1 个文件 · 38/42 通过",
    output: "提交后暂停支付按钮两秒，避免连续点击。\n未通过：后台任务重试与跨设备支付。",
  },
  {
    id: "refund",
    name: "事后退款",
    icon: <Grok size={14} />,
    meta: "Grok · +38 −0 · 2 个文件 · 42/42 通过",
    output: "每天结算时对账，将同一订单的第二笔付款退回原账户。用户会暂时看到两条扣款记录。",
  },
];

const decisions: [string, JudgeVerdict][] = [
  [
    "0:0",
    {
      winner: "key",
      scores: [9.1, 6.2],
      reason: "幂等键对所有服务实例都生效，内存里的记录只能保护当前实例。",
    },
  ],
  [
    "0:1",
    {
      winner: "lock",
      scores: [8.3, 4.1],
      reason: "行锁保留了弱网重试能力，关闭重试会让部分付款失败。",
    },
  ],
  [
    "0:2",
    { winner: "event", scores: [8.7, 7.2], reason: "两者都处理了重复回调，事件去重改动更少。" },
  ],
  [
    "0:3",
    {
      winner: "refund",
      scores: [3.8, 5.1],
      reason: "退款至少能纠正后台重试产生的重复扣款，按钮防抖只对连续点击有效。",
    },
  ],
  [
    "1:0",
    {
      winner: "key",
      scores: [9.2, 8],
      reason: "扣款成功后如果服务在写库前中断，行锁就会释放，幂等键仍能防止再次扣款。",
    },
  ],
  [
    "1:1",
    {
      winner: "event",
      scores: [8.8, 4.6],
      reason: "回调去重能即时避免重复履约，退款则要等到账单结算。",
    },
  ],
  [
    "2:0",
    {
      winner: "key",
      scores: [9.4, 8.6],
      reason: "支付幂等键能在请求重试时阻止第二次扣款。回调去重只能避免重复发货，可以单独补上。",
    },
  ],
];

export function JudgeBracketBasic() {
  const [step, setStep] = useState(-1);
  const [picked, setPicked] = useState<string>();
  useEffect(() => {
    if (step === decisions.length) return;
    const timer = window.setTimeout(
      () => {
        setStep((value) => value + 1);
        setPicked(undefined);
      },
      step < 0 ? 1500 : 1800,
    );
    return () => window.clearTimeout(timer);
  }, [step]);

  return (
    <div className="mx-auto w-full min-w-0 max-w-[680px]">
      <JudgeBracket
        contenders={contenders}
        judge="审查员"
        task="修复支付重试导致的重复扣款"
        verdicts={Object.fromEntries(decisions.slice(0, Math.max(0, step)))}
        judging={decisions[step]?.[0]}
        onPick={(winner) => {
          setPicked(winner.name);
          setStep(-1);
        }}
      />
      {picked && (
        <output className="mt-2 block text-xs text-success">已采用{picked}，正在重新演示。</output>
      )}
    </div>
  );
}
