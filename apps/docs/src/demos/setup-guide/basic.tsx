"use client";

import { SetupGuide } from "@matt-ui/motion";
import { useState } from "react";
import { SETUP_GROUPS } from "./data";

const INITIAL_DONE = SETUP_GROUPS.flatMap((group) =>
  group.tasks.filter((task) => task.done).map((task) => task.id),
);

export default function SetupGuideBasicDemo() {
  const [done, setDone] = useState<string[]>(INITIAL_DONE);
  const [notice, setNotice] = useState("");

  return (
    <div className="mx-auto grid w-full max-w-[320px] gap-2">
      <SetupGuide
        title="工作区初始化向导"
        data={SETUP_GROUPS}
        done={done}
        onDoneChange={(next) => {
          setDone(next);
          setNotice(`已完成 ${next.length} 项，进度由使用者保存`);
        }}
        onEdit={() => setNotice("已进入初始化清单编辑模式")}
        onClose={() => setNotice("已触发隐藏初始化向导")}
        surface="clean"
      />
      {notice && <p className="m-0 text-xs text-muted-foreground">{notice}</p>}
    </div>
  );
}
