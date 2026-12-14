"use client";

/**
 * CommitTrail 的分支选择状态：受控时只回传选择，非受控时写内部状态；
 * 选中的分支失效时回落到第一项。
 */
import { useMemo, useState } from "react";
import type { CommitTrailBranch } from "./commit-trail.types.js";
import { countCommits } from "./commit-trail.utils.js";

const resolveBranch = (branches: CommitTrailBranch[], name: string) =>
  branches.find((item) => item.name === name) ?? branches[0];

export const useCommitTrailState = ({
  branches,
  branch,
  defaultBranch,
  onBranchChange,
}: {
  branches: CommitTrailBranch[];
  branch?: string;
  defaultBranch?: string;
  onBranchChange?: (branch: string) => void;
}) => {
  const [internalBranch, setInternalBranch] = useState(defaultBranch ?? branches[0]?.name ?? "");
  const selected = resolveBranch(branches, branch ?? internalBranch);
  const count = selected ? countCommits(selected) : 0;
  const branchNames = useMemo(() => new Set(branches.map((item) => item.name)), [branches]);

  const selectBranch = (name: string) => {
    if (branch === undefined) setInternalBranch(name);
    onBranchChange?.(name);
  };

  return { selected, count, branchNames, selectBranch };
};
