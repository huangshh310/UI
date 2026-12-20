"use client";

import { SelfReviewLoop } from "@matt-ui/motion";
import { useEffect, useState } from "react";
import { REVIEW_SCRIPT } from "./data";

export default function SelfReviewLoopBasic() {
  const [step, setStep] = useState(2);
  const [picked, setPicked] = useState("");

  useEffect(() => {
    const timer = window.setInterval(() => {
      setStep((prev) => (prev + 1) % REVIEW_SCRIPT.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="mx-auto w-full max-w-[38rem]">
      <SelfReviewLoop
        onRoundSelect={(round, index) =>
          setPicked(`第 ${index + 1} 轮：${round.critique ?? round.draft}`)
        }
        critic={{ id: "critic", name: "评审智能体" }}
        maxRounds={4}
        data={REVIEW_SCRIPT[step] ?? REVIEW_SCRIPT[0]}
        task="撰写 Pricing v2 发布邮件"
        threshold={85}
        title="自检闭环"
        writer={{ id: "writer", name: "撰稿智能体" }}
      />
      {picked && <p className="m-0 mt-2 text-xs text-muted-foreground">{picked}</p>}
    </div>
  );
}
