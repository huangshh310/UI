"use client";

/**
 * 示例：main 分支的提交轨迹。第一个提交正在提交，invoice-pdf 合并默认展开，
 * 点击任意提交展开作者、可复制哈希与文件增删行；头部菜单可切换分支。
 */
import { CommitTrail } from "@matt-ui/ui";
import { COMMIT_BRANCHES } from "./data";

export default function CommitTrailBasicDemo() {
  return (
    <div className="grid w-full min-w-0 max-w-[440px] place-items-center max-sm:-mx-4 max-sm:w-[calc(100%+2rem)] max-sm:shrink-0">
      <CommitTrail data={COMMIT_BRANCHES} />
    </div>
  );
}
