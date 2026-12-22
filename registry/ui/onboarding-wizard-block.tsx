// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * OnboardingWizardBlock：由 StretchSwitch、OtpInput 与 NumberFlow 组合的三步工作区初始化引导区块。
 * 区域选项、表单值与步骤均由使用者提供或受控；完成动作只回调 onComplete，具体业务由使用者实现。
 */

import { NumberFlow } from "@/components/ui/number-flow";
import { OtpInput } from "@/components/ui/otp-input";
import { StretchSwitch } from "@/components/ui/stretch-switch";
import { cn } from "@/lib/utils";
import { Check, CheckCircle2, Globe, ShieldCheck } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type ComponentProps, type ReactNode, useId, useMemo, useState } from "react";

export const WIZARD_SURFACE_CLASS: Record<OnboardingWizardVariant, string> = {
  card: "rounded-3xl border border-solid border-border bg-card p-6 shadow-xs",
  embedded: "rounded-2xl bg-card p-5 shadow-none",
  elevated: "rounded-3xl border border-solid border-border bg-card p-6 shadow-md",
};

export const WIZARD_SECONDARY_BUTTON =
  "inline-flex h-8.5 cursor-pointer items-center rounded-xl bg-secondary px-3.5 font-sans text-xs font-medium text-secondary-foreground transition-colors outline-none hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40";

export const WIZARD_PRIMARY_BUTTON =
  "inline-flex h-9 cursor-pointer items-center rounded-full bg-primary px-4 font-sans text-xs font-medium text-primary-foreground shadow-xs transition-[background-color,transform] outline-none hover:bg-primary/92 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-1 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40";

export const WIZARD_INPUT =
  "h-9.5 max-w-md rounded-xl border border-solid border-border bg-background px-3 text-sm text-foreground outline-none transition-[border-color,box-shadow] focus:border-ring focus:ring-1 focus:ring-ring focus:ring-inset aria-invalid:border-destructive disabled:opacity-50";
export type OnboardingWizardVariant = "card" | "embedded" | "elevated";

/** 可选的部署区域，由使用者提供 */
export interface OnboardingRegion {
  /** 稳定标识，作为表单值 region */
  id: string;
  /** 区域名称 */
  label: string;
  /** 区域卡片右上角的补充信息，例如延迟 */
  hint?: string;
  disabled?: boolean;
}

/** 向导表单值 */
export interface OnboardingValue {
  workspace: string;
  /** 选中区域的 id */
  region: string;
  sso: boolean;
  audit: boolean;
  /** 团队口令，未填写时为空字符串 */
  otp: string;
}

/** 点击完成时回调的完整表单 */
export type OnboardingResult = OnboardingValue;

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface OnboardingWizardLabels {
  /** 未提供 title 时的默认标题 */
  title: string;
  progress: string;
  stepCounter: (step: number, total: number) => string;
  back: string;
  next: string;
  finish: string;
  restart: string;
  profileStep: string;
  profileStepHint: string;
  securityStep: string;
  securityStepHint: string;
  confirmStep: string;
  confirmStepHint: string;
  profileHeading: string;
  workspace: string;
  workspacePlaceholder: string;
  workspaceRequired: string;
  region: string;
  securityHeading: string;
  sso: string;
  ssoDescription: string;
  audit: string;
  auditDescription: string;
  otp: (length: number) => string;
  otpGroup: string;
  confirmHeading: string;
  security: string;
  ssoOn: string;
  ssoOff: string;
  auditOn: string;
  doneTitle: string;
  doneDescription: (workspace: string, region: string) => string;
}

export interface OnboardingWizardBlockProps extends Omit<
  ComponentProps<"div">,
  "title" | "defaultValue" | "onChange" | "children"
> {
  /** 向导主标题；省略时使用 labels.title */
  title?: ReactNode;
  /** 向导副标题 */
  description?: ReactNode;
  /** 容器视觉变体 */
  variant?: OnboardingWizardVariant;
  /** 可选的部署区域；为空时不渲染区域选择 */
  regions?: OnboardingRegion[];
  /** 团队口令位数 */
  otpLength?: number;
  /** 受控表单值 */
  value?: OnboardingValue;
  /** 非受控初始表单值；region 缺省取 regions[0] */
  defaultValue?: Partial<OnboardingValue>;
  onValueChange?: (value: OnboardingValue) => void;
  /** 受控步骤：0 基础信息、1 安全策略、2 确认、3 已完成 */
  step?: number;
  /** 非受控初始步骤 */
  defaultStep?: number;
  onStepChange?: (step: number) => void;
  /** 是否允许点击已完成步骤直接回跳 */
  allowStepJump?: boolean;
  /** 禁用全部输入与操作 */
  disabled?: boolean;
  /** 外部错误提示（例如提交失败），以 role=alert 播报 */
  error?: ReactNode;
  /** 覆盖组件内部文案 */
  labels?: Partial<OnboardingWizardLabels>;
  /** 点击完成时回调完整表单；未提供时不渲染完成按钮 */
  onComplete?: (result: OnboardingResult) => void;
}
/** 表单步骤数；step 等于该值表示已完成 */
export const ONBOARDING_STEP_COUNT = 3;

export const DEFAULT_ONBOARDING_WIZARD_LABELS: OnboardingWizardLabels = {
  title: "初始化你的团队工作区",
  progress: "完成度",
  stepCounter: (step, total) => `第 ${step} / ${total} 步`,
  back: "上一步",
  next: "下一步",
  finish: "完成初始化",
  restart: "重新配置",
  profileStep: "基础信息",
  profileStepHint: "命名与默认区域",
  securityStep: "安全策略",
  securityStepHint: "SSO 与团队口令",
  confirmStep: "确认启动",
  confirmStepHint: "核对配置并完成",
  profileHeading: "工作区基础信息",
  workspace: "工作区名称",
  workspacePlaceholder: "输入工作区名称",
  workspaceRequired: "请输入工作区名称",
  region: "默认部署区域",
  securityHeading: "安全与发布策略",
  sso: "强制企业单点登录（SSO）",
  ssoDescription: "所有新加入成员需通过企业身份源认证。",
  audit: "自动无障碍巡检门禁",
  auditDescription: "每次发布前自动执行无障碍检查。",
  otp: (length) => `可选：输入 ${length} 位团队口令完成绑定`,
  otpGroup: "团队安全口令",
  confirmHeading: "确认并启动工作区",
  security: "安全与门禁",
  ssoOn: "已开启 SSO 强制校验",
  ssoOff: "标准邮箱登录",
  auditOn: "无障碍巡检",
  doneTitle: "初始化已完成",
  doneDescription: (workspace, region) =>
    region
      ? `「${workspace}」已提交初始化，默认区域为 ${region}。`
      : `「${workspace}」已提交初始化。`,
};

const createInitialValue = (
  defaultValue: Partial<OnboardingValue> | undefined,
  regions: OnboardingRegion[] | undefined,
): OnboardingValue => ({
  workspace: "",
  region: regions?.find((item) => !item.disabled)?.id ?? "",
  sso: true,
  audit: true,
  otp: "",
  ...defaultValue,
});

const clampStep = (step: number) => Math.min(ONBOARDING_STEP_COUNT, Math.max(0, Math.trunc(step)));

/** 选中区域的展示名；找不到时回退为 id */
const regionLabel = (regions: OnboardingRegion[] | undefined, id: string) =>
  regions?.find((item) => item.id === id)?.label ?? id;
const useWizardValue = ({
  value,
  defaultValue,
  regions,
  onValueChange,
}: Pick<OnboardingWizardBlockProps, "value" | "defaultValue" | "regions" | "onValueChange">) => {
  const [inner, setInner] = useState(() => createInitialValue(defaultValue, regions));
  const current = value ?? inner;
  const patch = (next: Partial<OnboardingValue>) => {
    const merged = { ...current, ...next };
    if (value === undefined) setInner(merged);
    onValueChange?.(merged);
  };
  return { value: current, patch };
};

const useWizardStep = ({
  step,
  defaultStep,
  onStepChange,
}: Pick<OnboardingWizardBlockProps, "step" | "defaultStep" | "onStepChange">) => {
  const [inner, setInner] = useState(() => clampStep(defaultStep ?? 0));
  const go = (next: number) => {
    const target = clampStep(next);
    if (step === undefined) setInner(target);
    onStepChange?.(target);
  };
  return { step: clampStep(step ?? inner), go };
};
interface StepMeta {
  id: number;
  title: string;
  hint: string;
}

const stepMetas = (labels: OnboardingWizardLabels): StepMeta[] => [
  { id: 0, title: labels.profileStep, hint: labels.profileStepHint },
  { id: 1, title: labels.securityStep, hint: labels.securityStepHint },
  { id: 2, title: labels.confirmStep, hint: labels.confirmStepHint },
];

const badgeTone = (done: boolean, active: boolean) => {
  if (active) return "bg-secondary text-foreground";
  return done ? "bg-muted/75 text-foreground" : "bg-muted/40 text-muted-foreground";
};

const dotTone = (done: boolean, active: boolean) => {
  if (done) return "bg-success text-success-foreground";
  return active ? "bg-primary text-primary-foreground" : "bg-background text-muted-foreground";
};

const StepBadgeItem = ({
  item,
  done,
  active,
  canJump,
  onSelect,
}: {
  item: StepMeta;
  done: boolean;
  active: boolean;
  canJump: boolean;
  onSelect: () => void;
}) => (
  <button
    type="button"
    disabled={!canJump}
    aria-current={active ? "step" : undefined}
    data-slot="onboarding-wizard-step"
    onClick={onSelect}
    className={cn(
      "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs transition-colors outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-default",
      canJump && "cursor-pointer hover:bg-accent",
      badgeTone(done, active),
    )}
  >
    <span
      className={cn(
        "inline-flex size-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-semibold",
        dotTone(done, active),
      )}
    >
      {done ? <Check aria-hidden="true" className="size-3.5" /> : item.id + 1}
    </span>
    <div className="min-w-0">
      <p className="m-0 truncate font-medium">{item.title}</p>
      <p className="m-0 hidden truncate text-[11px] text-muted-foreground sm:block">{item.hint}</p>
    </div>
  </button>
);

const StepProgressTrack = ({ pct, reduced }: { pct: number; reduced: boolean | null }) => (
  <div
    data-slot="onboarding-wizard-progress"
    className="h-1 w-full overflow-hidden rounded-full bg-secondary"
  >
    <motion.div
      className="h-full rounded-full bg-primary"
      initial={false}
      animate={{ width: `${pct}%` }}
      transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 32 }}
    />
  </div>
);

interface StepHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  step: number;
  pct: number;
  reduced: boolean | null;
  canJump: boolean;
  labels: OnboardingWizardLabels;
  onSelectStep: (idx: number) => void;
}

const StepHeader = (p: StepHeaderProps) => (
  <div data-slot="onboarding-wizard-header" className="flex flex-col gap-4">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div>
        <p className="m-0 text-base font-semibold tracking-tight text-foreground">{p.title}</p>
        {p.description && (
          <p className="m-0 mt-0.5 text-xs text-muted-foreground">{p.description}</p>
        )}
      </div>
      <div className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1">
        <span className="text-xs text-muted-foreground">{p.labels.progress}</span>
        <NumberFlow value={p.pct} suffix="%" className="text-xs font-semibold text-foreground" />
      </div>
    </div>
    <StepProgressTrack pct={p.pct} reduced={p.reduced} />
    <div className="grid grid-cols-3 gap-2">
      {stepMetas(p.labels).map((item) => {
        const done = p.step > item.id;
        return (
          <StepBadgeItem
            key={item.id}
            item={item}
            done={done}
            active={p.step === item.id}
            canJump={p.canJump && done}
            onSelect={() => p.onSelectStep(item.id)}
          />
        );
      })}
    </div>
  </div>
);
interface StepPanelProps {
  value: OnboardingValue;
  regions?: OnboardingRegion[];
  labels: OnboardingWizardLabels;
  disabled?: boolean;
  patch: (next: Partial<OnboardingValue>) => void;
}

const RegionCard = ({
  item,
  selected,
  disabled,
  onSelect,
}: {
  item: OnboardingRegion;
  selected: boolean;
  disabled?: boolean;
  onSelect: () => void;
}) => (
  <button
    type="button"
    aria-pressed={selected}
    disabled={disabled || item.disabled}
    data-slot="onboarding-wizard-region"
    onClick={onSelect}
    className={cn(
      "flex cursor-pointer flex-col gap-1.5 rounded-xl border border-solid px-3.5 py-2.5 text-left text-xs font-medium transition-colors outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50",
      selected
        ? "border-primary bg-primary/8 text-foreground"
        : "border-transparent bg-secondary/75 text-muted-foreground hover:bg-accent hover:text-foreground",
    )}
  >
    <span className="flex items-center justify-between gap-2">
      <Globe aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
      {item.hint && (
        <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
          {item.hint}
        </span>
      )}
    </span>
    <span className="truncate">{item.label}</span>
  </button>
);

const RegionPicker = ({ value, regions, labels, disabled, patch }: StepPanelProps) => {
  const headingId = useId();
  if (!regions?.length) return null;
  return (
    <div className="flex flex-col gap-2">
      <span id={headingId} className="text-xs font-medium text-foreground">
        {labels.region}
      </span>
      <fieldset
        aria-labelledby={headingId}
        className="m-0 grid min-w-0 grid-cols-1 gap-2 border-0 p-0 sm:grid-cols-3"
      >
        {regions.map((item) => (
          <RegionCard
            key={item.id}
            item={item}
            selected={value.region === item.id}
            disabled={disabled}
            onSelect={() => patch({ region: item.id })}
          />
        ))}
      </fieldset>
    </div>
  );
};

const StepProfile = (props: StepPanelProps & { invalid: boolean }) => {
  const { value, labels, disabled, patch, invalid } = props;
  const inputId = useId();
  const errorId = `${inputId}-error`;
  return (
    <div data-slot="onboarding-wizard-profile" className="flex flex-col gap-4">
      <p className="m-0 text-sm font-semibold text-foreground">{labels.profileHeading}</p>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={inputId} className="text-xs font-medium text-foreground">
          {labels.workspace}
        </label>
        <input
          id={inputId}
          value={value.workspace}
          required
          disabled={disabled}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? errorId : undefined}
          onChange={(event) => patch({ workspace: event.target.value })}
          placeholder={labels.workspacePlaceholder}
          className={WIZARD_INPUT}
        />
        {invalid && (
          <p id={errorId} role="alert" className="m-0 text-xs text-destructive">
            {labels.workspaceRequired}
          </p>
        )}
      </div>
      <RegionPicker {...props} />
    </div>
  );
};

const SwitchRow = ({
  title,
  description,
  checked,
  disabled,
  onCheckedChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onCheckedChange: (next: boolean) => void;
}) => (
  <div className="flex items-center justify-between gap-3">
    <div>
      <p className="m-0 text-xs font-medium text-foreground">{title}</p>
      <p className="m-0 text-[11px] text-muted-foreground">{description}</p>
    </div>
    <StretchSwitch
      aria-label={title}
      checked={checked}
      disabled={disabled}
      onCheckedChange={onCheckedChange}
    />
  </div>
);

const StepSecurity = ({
  value,
  labels,
  disabled,
  patch,
  otpLength,
}: StepPanelProps & { otpLength: number }) => (
  <div data-slot="onboarding-wizard-security" className="flex flex-col gap-4">
    <p className="m-0 text-sm font-semibold text-foreground">{labels.securityHeading}</p>
    <div className="flex flex-col gap-3.5 rounded-2xl bg-muted/55 p-4">
      <SwitchRow
        title={labels.sso}
        description={labels.ssoDescription}
        checked={value.sso}
        disabled={disabled}
        onCheckedChange={(sso) => patch({ sso })}
      />
      <SwitchRow
        title={labels.audit}
        description={labels.auditDescription}
        checked={value.audit}
        disabled={disabled}
        onCheckedChange={(audit) => patch({ audit })}
      />
    </div>
    <div className="flex flex-col gap-2">
      <span className="text-xs font-medium text-foreground">{labels.otp(otpLength)}</span>
      <OtpInput
        length={otpLength}
        value={value.otp}
        disabled={disabled}
        onValueChange={(otp) => patch({ otp })}
        aria-label={labels.otpGroup}
      />
    </div>
  </div>
);

const SummaryItem = ({ term, detail }: { term: string; detail: string }) => (
  <div>
    <dt className="m-0 text-muted-foreground">{term}</dt>
    <dd className="m-0 mt-1 font-medium text-foreground">{detail}</dd>
  </div>
);

const StepSummary = ({
  value,
  regions,
  labels,
  completed,
}: StepPanelProps & { completed: boolean }) => {
  const region = regionLabel(regions, value.region);
  if (completed) {
    return (
      <div
        data-slot="onboarding-wizard-done"
        className="flex flex-col items-center gap-2.5 py-6 text-center"
      >
        <span className="inline-flex size-12 items-center justify-center rounded-full bg-success/12 text-success">
          <CheckCircle2 aria-hidden="true" className="size-6" />
        </span>
        <p className="m-0 text-base font-semibold tracking-tight text-foreground">
          {labels.doneTitle}
        </p>
        <p className="m-0 max-w-md text-xs leading-relaxed text-muted-foreground">
          {labels.doneDescription(value.workspace, region)}
        </p>
      </div>
    );
  }
  const security = [value.sso ? labels.ssoOn : labels.ssoOff, value.audit && labels.auditOn];
  return (
    <div data-slot="onboarding-wizard-confirm" className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <ShieldCheck aria-hidden="true" className="size-4 text-foreground" />
        <p className="m-0 text-sm font-semibold text-foreground">{labels.confirmHeading}</p>
      </div>
      <dl className="m-0 grid grid-cols-1 gap-3 rounded-2xl bg-muted/55 p-4 text-xs sm:grid-cols-3">
        <SummaryItem term={labels.workspace} detail={value.workspace} />
        {region && <SummaryItem term={labels.region} detail={region} />}
        <SummaryItem term={labels.security} detail={security.filter(Boolean).join(" · ")} />
      </dl>
    </div>
  );
};
const LAST_STEP = ONBOARDING_STEP_COUNT - 1;

interface WizardFooterProps {
  step: number;
  labels: OnboardingWizardLabels;
  disabled?: boolean;
  canFinish: boolean;
  onBack: () => void;
  onNext: () => void;
}

const WizardFooter = ({ step, labels, disabled, canFinish, onBack, onNext }: WizardFooterProps) => {
  const completed = step === ONBOARDING_STEP_COUNT;
  const showNext = !completed && (step < LAST_STEP || canFinish);
  return (
    <div
      data-slot="onboarding-wizard-footer"
      className="flex flex-wrap items-center justify-between gap-2 pt-2"
    >
      <button
        type="button"
        disabled={disabled || step === 0}
        onClick={onBack}
        className={WIZARD_SECONDARY_BUTTON}
      >
        {completed ? labels.restart : labels.back}
      </button>
      <div className="flex items-center gap-3">
        {!completed && (
          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
            {labels.stepCounter(step + 1, ONBOARDING_STEP_COUNT)}
          </span>
        )}
        {showNext && (
          <button
            type="button"
            disabled={disabled}
            onClick={onNext}
            className={WIZARD_PRIMARY_BUTTON}
          >
            {step === LAST_STEP ? labels.finish : labels.next}
          </button>
        )}
      </div>
    </div>
  );
};

const StepMotionPanel = ({
  panelKey,
  reduced,
  children,
}: {
  panelKey: number;
  reduced: boolean | null;
  children: ReactNode;
}) => (
  <AnimatePresence mode="wait" initial={false}>
    <motion.div
      key={panelKey}
      initial={reduced ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
    >
      {children}
    </motion.div>
  </AnimatePresence>
);

const StepBody = ({
  step,
  invalid,
  otpLength,
  ...panel
}: StepPanelProps & { step: number; invalid: boolean; otpLength: number }) => {
  if (step === 0) return <StepProfile {...panel} invalid={invalid} />;
  if (step === 1) return <StepSecurity {...panel} otpLength={otpLength} />;
  return <StepSummary {...panel} completed={step === ONBOARDING_STEP_COUNT} />;
};

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
const nativeDivProps = ({
  title: _title,
  description: _description,
  variant: _variant,
  regions: _regions,
  otpLength: _otpLength,
  value: _value,
  defaultValue: _defaultValue,
  onValueChange: _onValueChange,
  step: _step,
  defaultStep: _defaultStep,
  onStepChange: _onStepChange,
  allowStepJump: _allowStepJump,
  disabled: _disabled,
  error: _error,
  labels: _labels,
  onComplete: _onComplete,
  className: _className,
  ...rest
}: OnboardingWizardBlockProps) => rest;

const useWizardFlow = (props: OnboardingWizardBlockProps) => {
  const { value, patch } = useWizardValue(props);
  const { step, go } = useWizardStep(props);
  const [touched, setTouched] = useState(false);
  const invalid = touched && step === 0 && value.workspace.trim() === "";
  const next = () => {
    if (step === 0 && value.workspace.trim() === "") return setTouched(true);
    if (step === LAST_STEP) props.onComplete?.(value);
    go(step + 1);
  };
  const back = () => go(step === ONBOARDING_STEP_COUNT ? 0 : step - 1);
  return { value, patch, step, go, invalid, next, back };
};

const WizardContent = ({
  props,
  flow,
  labels,
  reduced,
}: {
  props: OnboardingWizardBlockProps;
  flow: ReturnType<typeof useWizardFlow>;
  labels: OnboardingWizardLabels;
  reduced: boolean | null;
}) => (
  <>
    <StepMotionPanel panelKey={flow.step} reduced={reduced}>
      <StepBody
        value={flow.value}
        regions={props.regions}
        labels={labels}
        disabled={props.disabled}
        patch={flow.patch}
        step={flow.step}
        invalid={flow.invalid}
        otpLength={props.otpLength ?? 4}
      />
    </StepMotionPanel>
    {props.error && (
      <p role="alert" data-slot="onboarding-wizard-error" className="m-0 text-xs text-destructive">
        {props.error}
      </p>
    )}
  </>
);

export const OnboardingWizardBlock = (props: OnboardingWizardBlockProps) => {
  const { variant = "card", allowStepJump = true, disabled, className } = props;
  const reduced = useReducedMotion();
  const labels = useMemo(
    () => ({ ...DEFAULT_ONBOARDING_WIZARD_LABELS, ...props.labels }),
    [props.labels],
  );
  const flow = useWizardFlow(props);
  const completed = flow.step === ONBOARDING_STEP_COUNT;
  const pct = completed ? 100 : Math.round(((flow.step + 1) / ONBOARDING_STEP_COUNT) * 100);

  return (
    <div
      {...nativeDivProps(props)}
      data-slot="onboarding-wizard-block"
      data-variant={variant}
      data-step={flow.step}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-5",
        WIZARD_SURFACE_CLASS[variant],
        className,
      )}
    >
      <StepHeader
        title={props.title ?? labels.title}
        description={props.description}
        step={flow.step}
        pct={pct}
        reduced={reduced}
        canJump={allowStepJump && !completed && !disabled}
        labels={labels}
        onSelectStep={flow.go}
      />
      <WizardContent props={props} flow={flow} labels={labels} reduced={reduced} />
      <WizardFooter
        step={flow.step}
        labels={labels}
        disabled={disabled}
        canFinish={Boolean(props.onComplete)}
        onBack={flow.back}
        onNext={flow.next}
      />
    </div>
  );
};
