"use client";

import { HeroBentoBlock } from "@matt-ui/ui";
import { useState } from "react";
import { HERO_BENTO_DATA } from "./data";

export default function HeroBentoBlockBasicDemo() {
  const [action, setAction] = useState("");

  return (
    <div className="flex w-full flex-col gap-2.5">
      <HeroBentoBlock
        announcement="新版本上线 · 空间画板 2.0"
        headline="让创意从灵感到落地，每一步都轻盈顺手"
        subheadline="专为独立创作者与产品团队打造的极简协作空间，告别繁琐菜单与视觉干扰。"
        socialProof="超过 12,000 支团队正在使用"
        data={HERO_BENTO_DATA}
        labels={{ primaryAction: "免费开始" }}
        onPrimaryClick={() => setAction("primary")}
        onSecondaryClick={() => setAction("secondary")}
      />
      {action && (
        <span className="text-center font-mono text-xs text-muted-foreground">
          {`onPrimaryClick / onSecondaryClick → ${action}`}
        </span>
      )}
    </div>
  );
}
