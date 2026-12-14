"use client";

/**
 * 示例：main 分支的提交轨迹。第一个提交正在提交，invoice-pdf 合并默认展开，
 * 点击任意提交展开作者、可复制哈希与文件增删行；头部菜单可切换分支。
 */
import { CommitTrail } from "@matt-ui/ui";
import type { CommitTrailBranch, CommitTrailCommit } from "@matt-ui/ui";

const INVOICE_COMMITS: CommitTrailCommit[] = [
  {
    hash: "8f2c1d4e6a9b3c5d7e0f1a2b4c6d8e0f2a4b6c8d",
    message: "Render line items as a `line-items.ts` table",
    author: { name: "Claude" },
    time: "42m",
    date: "Nov 12, 2026 at 3:11 PM",
    files: 2,
    additions: 74,
    deletions: 19,
    kind: "fix",
  },
  {
    hash: "a4d8f2c6e0b4a8d2f6c0e4b8a2d6f0c4e8b2a6d0",
    message: "Embed fonts in invoice exports",
    author: { name: "Tomás Reyes", coauthor: "Claude" },
    time: "44m",
    date: "Nov 12, 2026 at 3:09 PM",
    files: 3,
    additions: 22,
    deletions: 4,
    kind: "feature",
    body: "Subset the variable font so printed invoices no longer fall back to Helvetica.",
  },
  {
    hash: "c0e4a8d2f6b0c4e8a2d6f0b4c8e2a6d0f4b8c2e6",
    message: "Add the PDF route in `routes.ts`",
    author: { name: "Tomás Reyes" },
    time: "47m",
    date: "Nov 12, 2026 at 3:06 PM",
    files: 1,
    additions: 18,
    deletions: 0,
    kind: "docs",
  },
];

const TAX_COMMITS: CommitTrailCommit[] = [
  {
    hash: "d2f6b0c4e8a2d6f0b4c8e2a6d0f4b8c2e6a0d4f8",
    message: "Cache tax rates per region",
    author: { name: "Claude" },
    time: "52m",
    date: "Nov 12, 2026 at 3:01 PM",
    files: 2,
    additions: 45,
    deletions: 7,
    kind: "refactor",
  },
  {
    hash: "e6a0d4f8b2c6e0a4d8f2b6c0e4a8d2f6b0c4e8a2",
    message: "Look up VAT by billing address",
    author: { name: "Yuki Sato" },
    time: "57m",
    date: "Nov 12, 2026 at 2:56 PM",
    files: 1,
    additions: 26,
    deletions: 3,
    kind: "fix",
    body: "Use the billing country first, then fall back to the tax ID country.",
  },
];

const BRANCHES: CommitTrailBranch[] = [
  {
    name: "main",
    commits: [
      {
        hash: "0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b",
        message: "Add idempotency keys to refunds",
        author: { name: "Ines Okoro", coauthor: "Claude" },
        time: "11m",
        date: "Nov 12, 2026 at 3:42 PM",
        files: 4,
        additions: 86,
        deletions: 12,
        status: "running",
        body: "Retries now reuse the same key, so a double submit cannot create two refunds.",
      },
      {
        hash: "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
        message: "Retry failed webhooks in `queue.ts`",
        author: { name: "Claude" },
        time: "14m",
        date: "Nov 12, 2026 at 3:39 PM",
        files: 2,
        additions: 31,
        deletions: 8,
        kind: "fix",
      },
      {
        hash: "cccccccccccccccccccccccccccccccccccccccc",
        message: "Bump version in `package.json`",
        author: { name: "Mara Lind" },
        time: "27m",
        date: "Nov 12, 2026 at 3:26 PM",
        files: 1,
        additions: 1,
        deletions: 1,
        kind: "release",
      },
      {
        hash: "dddddddddddddddddddddddddddddddddddddddd",
        message: "Merge `invoice-pdf` into `main`",
        author: { name: "Tomás Reyes" },
        time: "39m",
        date: "Nov 12, 2026 at 3:14 PM",
        files: 0,
        additions: 0,
        deletions: 0,
        defaultOpen: true,
        children: INVOICE_COMMITS,
      },
      {
        hash: "eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee",
        message: "Fix rounding in `proration.ts`",
        author: { name: "Kai Brandt" },
        time: "45m",
        date: "Nov 12, 2026 at 3:08 PM",
        files: 1,
        additions: 3,
        deletions: 3,
        kind: "fix",
      },
      {
        hash: "ffffffffffffffffffffffffffffffffffffffff",
        message: "Merge `tax-rates` into `main`",
        author: { name: "Yuki Sato" },
        time: "49m",
        date: "Nov 12, 2026 at 3:04 PM",
        files: 0,
        additions: 0,
        deletions: 0,
        children: TAX_COMMITS,
      },
    ],
  },
  { name: "invoice-pdf", commits: INVOICE_COMMITS },
  { name: "tax-returns", commits: TAX_COMMITS },
];

export default function CommitTrailBasicDemo() {
  return (
    <div className="grid w-full min-w-0 max-w-[440px] place-items-center max-sm:-mx-4 max-sm:w-[calc(100%+2rem)] max-sm:shrink-0">
      <CommitTrail branches={BRANCHES} />
    </div>
  );
}
