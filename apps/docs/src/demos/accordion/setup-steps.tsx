"use client";

import { Accordion, Button, Input, Switch, type AccordionItem } from "@matt-ui/ui";
import { CheckCircle2, KeyRound, Rocket, Settings2 } from "lucide-react";
import { useState } from "react";

const workspaceItem = (
  workspace: string,
  finished: boolean,
  onChange: (value: string) => void,
  onNext: () => void,
): AccordionItem => ({
  value: "workspace",
  title: "1. 命名工作区",
  subtitle: finished ? workspace : "设置项目标识与默认地址",
  icon: <Settings2 className="size-3.5" />,
  badge: finished ? "已完成" : "当前步骤",
  content: (
    <div className="flex flex-col gap-3 pt-1">
      <Input
        aria-label="工作区标识"
        value={workspace}
        onValueChange={onChange}
        placeholder="例如：acme-ui"
      />
      <div className="flex justify-end">
        <Button size="sm" onClick={onNext}>
          保存并继续
        </Button>
      </div>
    </div>
  ),
});

const securityItem = (
  strictSso: boolean,
  finished: boolean,
  onChange: (checked: boolean) => void,
  onNext: () => void,
): AccordionItem => ({
  value: "security",
  title: "2. 配置访问安全",
  subtitle: strictSso ? "已开启强制单点登录" : "允许邮箱密码登录",
  icon: <KeyRound className="size-3.5" />,
  badge: finished ? "已完成" : "待配置",
  content: (
    <div className="flex flex-col gap-3 pt-1">
      <Switch label="要求团队成员通过 SSO 登录" checked={strictSso} onCheckedChange={onChange} />
      <div className="flex justify-end">
        <Button size="sm" onClick={onNext}>
          确认策略
        </Button>
      </div>
    </div>
  ),
});

const launchItem = (workspace: string, finished: boolean, onFinish: () => void): AccordionItem => ({
  value: "launch",
  title: "3. 发布首个环境",
  subtitle: finished ? "环境已就绪" : "确认配置并激活预览环境",
  icon: finished ? <CheckCircle2 className="size-3.5" /> : <Rocket className="size-3.5" />,
  badge: finished ? "已激活" : "最后一步",
  content: (
    <div className="flex items-center justify-between gap-3 pt-1">
      <span className="text-xs text-muted-foreground">
        将初始化 <strong className="text-foreground">{workspace || "default"}</strong> 工作区
      </span>
      <Button size="sm" onClick={onFinish}>
        完成初始化
      </Button>
    </div>
  ),
});

export default function AccordionSetupStepsDemo() {
  const [open, setOpen] = useState<string[]>(["workspace"]);
  const [done, setDone] = useState<string[]>([]);
  const [workspace, setWorkspace] = useState("matt-design-system");
  const [strictSso, setStrictSso] = useState(true);

  const completeStep = (step: string, nextStep?: string) => {
    setDone((prev) => (prev.includes(step) ? prev : [...prev, step]));
    setOpen(nextStep ? [nextStep] : []);
  };

  const items = [
    workspaceItem(workspace, done.includes("workspace"), setWorkspace, () =>
      completeStep("workspace", "security"),
    ),
    securityItem(strictSso, done.includes("security"), setStrictSso, () =>
      completeStep("security", "launch"),
    ),
    launchItem(workspace, done.includes("launch"), () => completeStep("launch")),
  ];

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Accordion variant="separated" value={open} onValueChange={setOpen} items={items} />
    </div>
  );
}
