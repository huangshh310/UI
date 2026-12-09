"use client";

import { FileDiff, GitPullRequest, RotateCcw } from "lucide-react";
import { useState } from "react";
import { Marker, MarkerContent, MarkerIcon } from "@matt-ui/ui";

const LINKS = [
  { href: "#interactive", icon: GitPullRequest, label: "查看合并请求 #412" },
  { href: "#changed-files", icon: FileDiff, label: "打开 rate-limit.ts 的变更对比" },
] as const;

export default function MarkerInteractiveDemo() {
  const [reverted, setReverted] = useState(false);
  const actionLabel = reverted ? "重新应用此次改动" : "撤回此次改动";

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      {LINKS.map((item) => {
        const Icon = item.icon;
        return (
          <Marker
            key={item.href}
            render={
              <a href={item.href} aria-label={item.label} onClick={(ev) => ev.preventDefault()} />
            }
          >
            <MarkerIcon>
              <Icon />
            </MarkerIcon>
            <MarkerContent>{item.label}</MarkerContent>
          </Marker>
        );
      })}

      <Marker
        render={
          <button
            type="button"
            aria-label={actionLabel}
            onClick={() => setReverted((prev) => !prev)}
          />
        }
      >
        <MarkerIcon>
          <RotateCcw />
        </MarkerIcon>
        <MarkerContent>{actionLabel}</MarkerContent>
      </Marker>

      {reverted ? (
        <p className="m-0 font-mono text-xs text-muted-foreground">
          已撤回本次改动，可再次点击上方按钮恢复。
        </p>
      ) : null}
    </div>
  );
}
