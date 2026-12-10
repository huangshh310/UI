"use client";

/**
 * 示例：受控四步结账流程——上一步/下一步按钮带边界禁用。
 */
import { useState } from "react";
import {
  Stepper,
  StepperContent,
  StepperItem,
  StepperSeparator,
  StepperTrigger,
} from "@matt-ui/ui";

const STEPS = [
  { title: "确认订单", content: "核对商品清单、数量与优惠券，确认无误后继续。" },
  { title: "配送信息", content: "填写收货地址与配送时段，支持工作日/周末预约。" },
  { title: "支付方式", content: "选择在线支付或货到付款，企业订单可申请月结。" },
  { title: "完成下单", content: "订单已提交，可在「我的订单」中跟踪履约进度。" },
];

const NAV_BUTTON_CLASS =
  "h-8 appearance-none rounded-lg px-3 font-sans text-[13px] font-medium outline-none transition-all duration-(--ui-duration-fast) not-disabled:cursor-pointer focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-45 motion-reduce:transition-none";

export default function StepperBasicDemo() {
  const [value, setValue] = useState(0);
  const isFirst = value === 0;
  const isLast = value === STEPS.length - 1;

  return (
    <div className="flex w-full max-w-xl flex-col gap-5">
      <Stepper value={value} onValueChange={setValue} aria-label="结账流程">
        {STEPS.map((step, index) => (
          <StepperItem key={step.title} step={index} title={step.title}>
            <StepperTrigger />
            {index < STEPS.length - 1 && <StepperSeparator />}
          </StepperItem>
        ))}
        {STEPS.map((step, index) => (
          <StepperContent
            key={step.title}
            step={index}
            className="mt-4 rounded-xl border border-solid border-border/80 bg-card p-4 text-muted-foreground"
          >
            {step.content}
          </StepperContent>
        ))}
      </Stepper>

      <div className="flex items-center justify-between">
        <button
          type="button"
          disabled={isFirst}
          onClick={() => setValue((v) => Math.max(0, v - 1))}
          className={`${NAV_BUTTON_CLASS} border border-solid border-input bg-card text-foreground not-disabled:hover:bg-accent`}
        >
          上一步
        </button>
        <span className="text-xs text-muted-foreground tabular-nums">
          {value + 1} / {STEPS.length}
        </span>
        <button
          type="button"
          disabled={isLast}
          onClick={() => setValue((v) => Math.min(STEPS.length - 1, v + 1))}
          className={`${NAV_BUTTON_CLASS} border-0 bg-primary text-primary-foreground not-disabled:hover:opacity-90`}
        >
          下一步
        </button>
      </div>
    </div>
  );
}
