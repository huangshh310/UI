/**
 * CommitTrail 示例数据。正式组件不内置任何分支或提交记录，这里的数据只服务于展示站示例。
 */
import type { CommitTrailBranch, CommitTrailCommit } from "@matt-ui/ui";

export const INVOICE_COMMITS: CommitTrailCommit[] = [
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

export const TAX_COMMITS: CommitTrailCommit[] = [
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

export const COMMIT_BRANCHES: CommitTrailBranch[] = [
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

export interface GitLogBranchPayload {
  ref_name: string;
  entries: {
    sha: string;
    subject: string;
    author_name: string;
    relative_time: string;
    committed_at: string;
    changed_files: number;
    insertions: number;
    deletions: number;
    category?: "feature" | "fix" | "refactor" | "docs" | "release";
  }[];
}

export const RAW_GIT_LOG_RESPONSE: GitLogBranchPayload[] = [
  {
    ref_name: "release/v2.4",
    entries: [
      {
        sha: "9a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b",
        subject: "Update migration guide in `CHANGELOG.md`",
        author_name: "Lin Chen",
        relative_time: "5m",
        committed_at: "Dec 20, 2026",
        changed_files: 2,
        insertions: 48,
        deletions: 6,
        category: "docs",
      },
      {
        sha: "1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c",
        subject: "Guard empty cursor in `pagination.ts`",
        author_name: "Hana Park",
        relative_time: "19m",
        committed_at: "Dec 20, 2026",
        changed_files: 1,
        insertions: 14,
        deletions: 3,
        category: "fix",
      },
    ],
  },
];

export const adaptGitLog = (payload: GitLogBranchPayload[]): CommitTrailBranch[] =>
  payload.map((branch) => ({
    name: branch.ref_name,
    commits: branch.entries.map((entry) => ({
      hash: entry.sha,
      message: entry.subject,
      author: { name: entry.author_name },
      time: entry.relative_time,
      date: entry.committed_at,
      files: entry.changed_files,
      additions: entry.insertions,
      deletions: entry.deletions,
      kind: entry.category,
    })),
  }));
