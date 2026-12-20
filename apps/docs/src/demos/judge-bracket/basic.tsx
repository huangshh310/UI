"use client";

import { JudgeBracket } from "@matt-ui/ui";
import { useEffect, useState } from "react";
import { PAYMENT_CONTENDERS, PAYMENT_DECISIONS } from "./data";

export default function JudgeBracketBasic() {
  const [step, setStep] = useState(-1);
  const [picked, setPicked] = useState<string>();
  useEffect(() => {
    if (step === PAYMENT_DECISIONS.length) return;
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
        data={{
          contenders: PAYMENT_CONTENDERS,
          verdicts: Object.fromEntries(PAYMENT_DECISIONS.slice(0, Math.max(0, step))),
          judging: PAYMENT_DECISIONS[step]?.[0],
        }}
        judge="审查员"
        task="修复支付重试导致的重复扣款"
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
