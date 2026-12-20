"use client";

import { CommitTrail } from "@matt-ui/ui";
import { adaptGitLog, RAW_GIT_LOG_RESPONSE } from "./data";

export default function CommitTrailAdapterDemo() {
  return (
    <div className="grid w-full min-w-0 max-w-[440px] place-items-center">
      <CommitTrail
        data={RAW_GIT_LOG_RESPONSE}
        adapter={adaptGitLog}
        labels={{
          commitCount: (n) => `${n} 条提交`,
          files: (n) => `${n} 个文件`,
          committing: "提交中",
          kinds: {
            feature: "新特性",
            fix: "修复",
            refactor: "重构",
            docs: "文档",
            release: "发布",
          },
        }}
      />
    </div>
  );
}
