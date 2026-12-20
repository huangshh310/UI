import type { TreeNode } from "@matt-ui/ui";
import { Archive, FileCode2, FileText, Folder, Terminal } from "lucide-react";

export const WORKSPACE_TREE_NODES: TreeNode[] = [
  {
    id: "prompts",
    label: "prompts",
    meta: "2",
    icon: <Folder className="size-3.5" />,
    children: [
      {
        id: "prompts/system.md",
        label: "system.md",
        meta: "2.1 KB",
        icon: <FileText className="size-3.5" />,
      },
      {
        id: "prompts/citation.md",
        label: "citation.md",
        meta: "1.4 KB",
        icon: <FileText className="size-3.5" />,
      },
    ],
  },
  {
    id: "runs",
    label: "runs",
    meta: "2",
    icon: <Folder className="size-3.5" />,
    children: [
      {
        id: "runs/run-418",
        label: "run-418",
        meta: "3",
        icon: <Folder className="size-3.5" />,
        children: [
          {
            id: "runs/run-418/report.md",
            label: "report.md",
            meta: "18.4 KB",
            icon: <FileText className="size-3.5" />,
          },
          {
            id: "runs/run-418/trace.json",
            label: "trace.json",
            meta: "64.2 KB",
            icon: <FileCode2 className="size-3.5" />,
          },
          {
            id: "runs/run-418/stdout.log",
            label: "stdout.log",
            meta: "4.8 KB",
            icon: <Terminal className="size-3.5" />,
          },
        ],
      },
      {
        id: "runs/run-409",
        label: "run-409",
        meta: "已归档",
        disabled: true,
        icon: <Archive className="size-3.5" />,
      },
    ],
  },
  {
    id: "memory",
    label: "memory",
    meta: "空目录",
    icon: <Folder className="size-3.5" />,
    children: [],
  },
  {
    id: "agent.config.ts",
    label: "agent.config.ts",
    meta: "820 B",
    icon: <FileCode2 className="size-3.5" />,
  },
];
