import type {
  ComputerUseAgent,
  ComputerUseCursor,
  ComputerUseData,
  ComputerUseSessionStatus,
  ComputerUseStep,
} from "@matt-ui/motion";

export type StudioTone = "friendly" | "concise" | "formal";

export interface StudioToneOption {
  id: StudioTone;
  label: string;
  greeting: (name: string, aliasText: string) => string;
}

export const STUDIO_TONE_OPTIONS: readonly StudioToneOption[] = [
  {
    id: "friendly",
    label: "亲切自然",
    greeting: (name, aliasText) =>
      `你好，欢迎来到${name}${aliasText}！需要我帮你快速了解工作区配置吗？`,
  },
  {
    id: "concise",
    label: "简明专业",
    greeting: (name, aliasText) => `这里是${name}${aliasText}支持助手。请说明问题，我将立即处理。`,
  },
  {
    id: "formal",
    label: "严谨规范",
    greeting: (name, aliasText) =>
      `您好，您已接入${name}${aliasText}服务台。请提供工单编号以便核验。`,
  },
];

export const STUDIO_BROWSER_AGENT: ComputerUseAgent = {
  id: "studio-browser",
  name: "浏览器智能体",
  model: "视觉模型 v5",
  color: "var(--ui-palette-blue)",
};

export const STUDIO_SETUP_URL = "app.studio.example/setup";

export interface SetupDemoFrame {
  stepNumber: number;
  stageIndex: number;
  status: ComputerUseSessionStatus;
  step: ComputerUseStep;
  cursor: ComputerUseCursor;
  companyName: string;
  shortNames: readonly string[];
  tone: StudioTone;
}

export const SETUP_DEMO_FRAMES: readonly SetupDemoFrame[] = [
  {
    stepNumber: 1,
    stageIndex: 0,
    status: "running",
    step: { kind: "open", label: "定位工作室名称输入框", detail: STUDIO_SETUP_URL },
    cursor: { x: 24, y: 58, click: 1 },
    companyName: "星云",
    shortNames: [],
    tone: "friendly",
  },
  {
    stepNumber: 2,
    stageIndex: 0,
    status: "running",
    step: { kind: "type", label: "输入工作室名称", detail: "星云工作室" },
    cursor: { x: 34, y: 58, click: 2 },
    companyName: "星云工作室",
    shortNames: [],
    tone: "friendly",
  },
  {
    stepNumber: 3,
    stageIndex: 1,
    status: "running",
    step: { kind: "click", label: "添加常用简称芯片", detail: "星云 · Nebula" },
    cursor: { x: 46, y: 58, click: 3 },
    companyName: "星云工作室",
    shortNames: ["星云", "Nebula"],
    tone: "friendly",
  },
  {
    stepNumber: 4,
    stageIndex: 1,
    status: "running",
    step: { kind: "select", label: "切换对外回复语气", detail: "简明专业" },
    cursor: { x: 31, y: 83, click: 4 },
    companyName: "星云工作室",
    shortNames: ["星云", "Nebula"],
    tone: "concise",
  },
  {
    stepNumber: 5,
    stageIndex: 2,
    status: "running",
    step: { kind: "scroll", label: "核对实时接待草稿", detail: "已同步品牌名与语气" },
    cursor: { x: 76, y: 52, click: 5 },
    companyName: "星云工作室",
    shortNames: ["星云", "Nebula"],
    tone: "concise",
  },
  {
    stepNumber: 6,
    stageIndex: 2,
    status: "done",
    step: { kind: "check", label: "完成初始化向导配置", detail: "草稿已保存" },
    cursor: { x: 52, y: 58, click: 6 },
    companyName: "星云工作室",
    shortNames: ["星云", "Nebula"],
    tone: "concise",
  },
];

export const STATIC_RUNNING_SAMPLE: ComputerUseData = {
  agent: STUDIO_BROWSER_AGENT,
  url: STUDIO_SETUP_URL,
  status: "running",
  cursor: { x: 30, y: 58, click: 2 },
  step: { kind: "type", label: "输入工作室名称", detail: "星云工作室" },
  progress: { current: 2, total: 6 },
};

export const STATIC_TAKEOVER_SAMPLE: ComputerUseData = {
  agent: STUDIO_BROWSER_AGENT,
  url: "app.studio.example/setup/tone",
  status: "running",
  control: "you",
  cursor: { x: 36, y: 78, click: 3 },
  step: { kind: "select", label: "切换对外回复语气", detail: "等待人工确认" },
  progress: { current: 4, total: 6 },
};

export const STATIC_FAILED_SAMPLE: ComputerUseData = {
  agent: {
    id: "billing-browser",
    name: "表单巡检智能体",
    model: "视觉模型 v5",
    color: "var(--ui-palette-purple)",
  },
  url: "app.studio.example/billing/verify",
  status: "failed",
  cursor: { x: 64, y: 48 },
  step: { kind: "wait", label: "等待目标表单响应超时", detail: "请接管核对" },
  progress: { current: 3, total: 6 },
};

export interface WizardWalkthroughState {
  frameIndex: number;
  companyName: string;
  shortNames: readonly string[];
  tone: StudioTone;
}

export const INITIAL_WIZARD_STATE: WizardWalkthroughState = {
  frameIndex: 0,
  companyName: SETUP_DEMO_FRAMES[0]!.companyName,
  shortNames: SETUP_DEMO_FRAMES[0]!.shortNames,
  tone: SETUP_DEMO_FRAMES[0]!.tone,
};

export function advanceWizardFrame(prev: WizardWalkthroughState): WizardWalkthroughState {
  const nextIndex = (prev.frameIndex + 1) % SETUP_DEMO_FRAMES.length;
  const frame = SETUP_DEMO_FRAMES[nextIndex]!;
  return {
    frameIndex: nextIndex,
    companyName: frame.companyName,
    shortNames: frame.shortNames,
    tone: frame.tone,
  };
}
