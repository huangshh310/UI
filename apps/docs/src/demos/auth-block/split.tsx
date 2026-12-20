"use client";

import { AuthBlock } from "@matt-ui/ui";
import { useState } from "react";
import { SPLIT_BRAND_DATA, SPLIT_SHOWCASE_METRICS } from "./data";

export default function AuthBlockSplitDemo() {
  const [notice, setNotice] = useState("");

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <AuthBlock
        layout="split"
        variant="elevated"
        brandName={SPLIT_BRAND_DATA.brandName}
        showcaseBadge={SPLIT_BRAND_DATA.showcaseBadge}
        showcaseTitle={SPLIT_BRAND_DATA.showcaseTitle}
        tagline={SPLIT_BRAND_DATA.tagline}
        showcaseMetrics={SPLIT_SHOWCASE_METRICS}
        complianceNote={SPLIT_BRAND_DATA.complianceNote}
        defaultMode="signup"
        onSsoClick={() => setNotice("正在跳转企业身份提供商…")}
        onSubmit={({ mode, email }) =>
          setNotice(`${mode === "login" ? "登录" : "注册"}请求已提交：${email}`)
        }
      />
      {notice && <span className="font-mono text-xs text-muted-foreground">{notice}</span>}
    </div>
  );
}
