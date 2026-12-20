"use client";

import { SetupGuide } from "@matt-ui/motion";
import { useState } from "react";
import { SETUP_GROUPS } from "./data";

export default function SetupGuideBasicDemo() {
  const [notice, setNotice] = useState("");

  return (
    <div className="mx-auto grid w-full max-w-[320px] gap-2">
      <SetupGuide
        title="工作区初始化向导"
        groups={SETUP_GROUPS}
        onEdit={() => setNotice("已进入初始化清单编辑模式")}
        onClose={() => setNotice("已触发隐藏初始化向导")}
        surface="clean"
      />
      {notice && <p className="m-0 text-xs text-muted-foreground">{notice}</p>}
    </div>
  );
}
