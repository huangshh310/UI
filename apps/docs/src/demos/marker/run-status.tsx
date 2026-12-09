"use client";

import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { Card, CardContent, Marker, MarkerContent, MarkerIcon } from "@matt-ui/ui";

export default function MarkerRunStatusDemo() {
  return (
    <Card className="w-full max-w-md">
      <CardContent className="flex flex-col gap-4 pt-5">
        <div className="space-y-0.5">
          <p className="m-0 text-sm font-semibold text-foreground">代理运行记录</p>
          <p className="m-0 font-mono text-xs text-muted-foreground">fix/rate-limit-window</p>
        </div>

        <div className="flex flex-col gap-3">
          <Marker>
            <MarkerIcon>
              <CheckCircle2 />
            </MarkerIcon>
            <MarkerContent>读取 src/lib/rate-limit.ts</MarkerContent>
          </Marker>

          <Marker>
            <MarkerIcon>
              <CheckCircle2 />
            </MarkerIcon>
            <MarkerContent>在预发环境复现 429 限流异常</MarkerContent>
          </Marker>

          <Marker>
            <MarkerIcon>
              <CheckCircle2 />
            </MarkerIcon>
            <MarkerContent>将滑动时间窗口放宽至 60s</MarkerContent>
          </Marker>

          <Marker>
            <MarkerIcon className="text-destructive">
              <XCircle />
            </MarkerIcon>
            <MarkerContent className="flex flex-wrap items-center gap-2">
              <span>src/db/schema.ts 类型校验未通过</span>
              <span className="inline-flex h-5 items-center rounded-md bg-destructive/12 px-1.5 text-[11px] font-medium text-destructive dark:bg-destructive/15">
                失败
              </span>
            </MarkerContent>
          </Marker>

          <Marker render={<output />} aria-live="polite">
            <MarkerIcon>
              <Loader2 className="animate-spin motion-reduce:animate-none" />
            </MarkerIcon>
            <MarkerContent>正在重新运行测试套件…</MarkerContent>
          </Marker>
        </div>
      </CardContent>
    </Card>
  );
}
