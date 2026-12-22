// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { Popover } from "@base-ui/react/popover";
import {
  ArrowUp,
  Check,
  ChevronDown,
  CircleCheck,
  Folder,
  Hand,
  ListChecks,
  LoaderCircle,
  Mic,
  Plus,
  ShieldAlert,
  X,
} from "lucide-react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const chatComposerVariants =
  "@container relative isolate box-border w-full max-w-[680px] min-w-0 font-sans text-[16px] leading-6 font-normal text-card-foreground antialiased [&_*]:box-border [&_button]:touch-manipulation [&_svg]:block";
export const chatCard = "rounded-4xl shadow-xs ring-1 ring-foreground/15";
export const chatButton =
  "inline-flex h-[34px] min-w-0 cursor-pointer appearance-none items-center justify-center gap-[7px] rounded-lg border-0 bg-transparent p-0 font-sans text-[length:inherit] leading-[inherit] font-normal whitespace-nowrap outline-none motion-safe:transition-colors motion-safe:duration-(--ui-duration-fast) hover:bg-foreground/[.04] hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring disabled:pointer-events-none data-[popup-open]:bg-foreground/[.04] data-[popup-open]:text-foreground [&_svg]:shrink-0 [&_svg]:stroke-[1.6]";
export const chatIconButton = "w-[34px] shrink-0 text-muted-foreground";
export const chatSendButton =
  "w-[34px] shrink-0 bg-foreground/95 text-background hover:bg-foreground hover:text-background disabled:bg-foreground/[.065] disabled:text-foreground/35";
export const chatPanel =
  "box-border max-h-(--available-height) max-w-(--available-width) origin-(--transform-origin) overflow-y-auto overscroll-contain rounded-xl bg-popover p-[5px] font-sans text-[16px] leading-6 text-popover-foreground shadow-lg ring-1 ring-border outline-none motion-safe:transition-[opacity,scale] motion-safe:duration-(--ui-duration-fast) data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:opacity-0 [&_*]:box-border";
export const chatOption =
  "flex min-h-[39px] w-full cursor-pointer appearance-none items-center gap-[11px] rounded-lg border-0 bg-transparent px-[10px] py-1 text-left font-sans text-[length:inherit] leading-5 font-normal text-inherit outline-none data-[highlighted]:bg-foreground/[.055]";
export const chatMotion = `@media (prefers-reduced-motion:no-preference){
@keyframes matt-composer-wave{0%,100%{transform:scaleY(.14)}50%{transform:scaleY(1)}}
@keyframes matt-composer-rise{from{opacity:0;transform:translateY(3px)}}
[data-slot=composer-voice] span{animation:matt-composer-wave calc(var(--ui-duration-slow)*2) var(--ui-ease-in-out) infinite}
[data-slot=composer-voice],[data-slot=composer-heard] b{animation:matt-composer-rise var(--ui-duration-normal) var(--ui-ease-out)}
}`;
export interface ChatComposerApp {
  id: string;
  name: string;
  logo?: ReactNode;
}
export interface ChatComposerModel extends ChatComposerApp {
  description?: string;
}
/** 添加菜单中的自定义工具；点击时以 id 调用 onAttach */
export interface ChatComposerTool extends ChatComposerModel {
  /** 分组标题，显示在该项上方 */
  group?: string;
}
export type ChatApprovalMode = "ask" | "auto" | "full";
export interface ChatComposerSendDetails {
  /** 当前模型 id；未提供 models 时为 null */
  model: string | null;
  folder: string | null;
  apps: string[];
  source: "typed" | "voice";
  approval: ChatApprovalMode;
  plan: boolean;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ChatComposerLabels {
  /** 输入框的可访问名称 */
  message: string;
  /** 未传 placeholder 时的占位文字 */
  placeholder: string;
  add: string;
  voice: string;
  send: string;
  discardVoice: string;
  useVoice: string;
  listening: string;
  sent: string;
  modelSelected: (name: string) => string;
  folder: string;
  folderShort: string;
  folderDescription: string;
  folderSelected: (name: string) => string;
  folderLeft: string;
  apps: string;
  appsGroup: string;
  appConnected: (name: string) => string;
  appDisconnected: (name: string) => string;
  plan: string;
  planEnable: string;
  planDisable: string;
  planOn: string;
  planOff: string;
  approvalTitle: string;
  learnMore: string;
  approvalHint: string;
  approvalAsk: string;
  approvalAskDescription: string;
  approvalAuto: string;
  approvalAutoDescription: string;
  approvalFull: string;
  approvalFullDescription: string;
}

export type ChatComposerProps = Omit<
  ComponentProps<"div">,
  "children" | "defaultValue" | "onChange"
> & {
  /** 受控的输入内容 */
  value?: string;
  /** 非受控的初始输入内容 */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  /** 禁用输入、菜单与发送 */
  disabled?: boolean;
  /** 只读：可查看内容，不能编辑或发送 */
  readOnly?: boolean;
  /** 发送前必须有内容，同时标记 aria-required */
  required?: boolean;
  /** 错误提示，提供时输入框标记 aria-invalid */
  error?: ReactNode;
  /** 模型选项；为空时不渲染模型选择器 */
  models?: readonly ChatComposerModel[];
  /** 受控的当前模型 id */
  model?: string;
  /** 非受控的初始模型 id，默认首项 */
  defaultModel?: string;
  onModelChange?: (model: ChatComposerModel) => void;
  /** 语音识别得到的文本，提供时渲染语音输入按钮并逐词呈现 */
  dictation?: string;
  onSend?: (message: string, details: ChatComposerSendDetails) => void;
  /** 添加菜单中的自定义工具；需同时提供 onAttach */
  tools?: readonly ChatComposerTool[];
  /** 选择自定义工具时触发；未提供时不渲染自定义工具 */
  onAttach?: (toolId: string) => void;
  /** 受控的审批策略 */
  approval?: ChatApprovalMode;
  /** 非受控的初始审批策略 */
  defaultApproval?: ChatApprovalMode;
  onApprovalChange?: (mode: ChatApprovalMode) => void;
  /** 打开审批菜单时触发，可用于拉取最新策略 */
  onRequestApproval?: () => void;
  /** 审批策略加载中：按钮显示加载并标记 aria-busy */
  approvalLoading?: boolean;
  /** 提供时「了解更多」调用它，否则展开内置说明 */
  onLearnMore?: () => void;
  /** 受控的计划模式 */
  plan?: boolean;
  /** 非受控的初始计划模式 */
  defaultPlan?: boolean;
  onPlanChange?: (plan: boolean) => void;
  /** 文件夹选项；为空时不渲染文件夹入口 */
  folders?: readonly string[];
  /** 受控的当前文件夹，null 表示未选择 */
  folder?: string | null;
  /** 非受控的初始文件夹 */
  defaultFolder?: string | null;
  onFolderChange?: (folder: string | null) => void;
  /** 可连接的应用；为空时不渲染应用入口 */
  apps?: readonly ChatComposerApp[];
  /** 受控的已连接应用 id */
  connectedApps?: readonly string[];
  /** 非受控的初始已连接应用 id */
  defaultConnectedApps?: readonly string[];
  onConnectedAppsChange?: (connected: string[]) => void;
  /** 是否显示底栏（文件夹与应用）；关闭时应用移入添加菜单 */
  tray?: boolean;
  foot?: ReactNode;
  /** 覆盖组件内部文案 */
  labels?: Partial<ChatComposerLabels>;
};
type ComposerOptions = ChatComposerProps & {
  models: readonly ChatComposerModel[];
  apps: readonly ChatComposerApp[];
  folders: readonly string[];
  tools: readonly ChatComposerTool[];
  tray: boolean;
  labels: ChatComposerLabels;
};

/** 受控值优先；非受控时写入内部状态，两种模式都回调新值 */
function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (next: T) => void) {
  const [inner, setInner] = useState(defaultValue);
  const current = value === undefined ? inner : value;
  const set = (next: T) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return [current, set] as const;
}

const NO_APPS: readonly string[] = [];

function useChoices(options: ComposerOptions) {
  const { labels } = options;
  const [notice, say] = useState("");
  const [modelId, setModelId] = useControllable(options.model, options.defaultModel);
  const model = options.models.find((m) => m.id === modelId) ?? options.models[0];
  const [folder, setFolder] = useControllable(
    options.folder,
    options.defaultFolder ?? null,
    options.onFolderChange,
  );
  const [ids, setIds] = useControllable<readonly string[]>(
    options.connectedApps,
    options.defaultConnectedApps ?? NO_APPS,
  );
  const connected = ids.filter((id) => options.apps.some((app) => app.id === id));
  function pickModel(next: ChatComposerModel) {
    setModelId(next.id);
    options.onModelChange?.(next);
    say(labels.modelSelected(next.name));
  }
  function pickFolder(name: string) {
    const next = folder === name ? null : name;
    setFolder(next);
    say(next ? labels.folderSelected(next) : labels.folderLeft);
  }
  function toggleApp(app: ChatComposerApp) {
    const removing = connected.includes(app.id);
    const next = removing ? connected.filter((id) => id !== app.id) : [...connected, app.id];
    setIds(next);
    options.onConnectedAppsChange?.(next);
    say((removing ? labels.appDisconnected : labels.appConnected)(app.name));
  }
  return { model, folder, connected, pickModel, pickFolder, toggleApp, notice, say };
}

function usePermissions(options: ComposerOptions) {
  const [approval, approve] = useControllable<ChatApprovalMode>(
    options.approval,
    options.defaultApproval ?? "ask",
    options.onApprovalChange,
  );
  const [plan, setPlan] = useControllable(
    options.plan,
    options.defaultPlan ?? false,
    options.onPlanChange,
  );
  const busy = Boolean(options.approvalLoading);
  function request() {
    if (!busy) options.onRequestApproval?.();
  }
  return { approval, approve, plan, setPlan, busy, request };
}
const POLICY_ICONS = {
  ask: Hand,
  auto: CircleCheck,
  full: ShieldAlert,
} as const;

const POLICY_IDS: readonly ChatApprovalMode[] = ["ask", "auto", "full"];

function policyCopy(id: ChatApprovalMode, labels: ChatComposerLabels) {
  if (id === "auto") {
    return { name: labels.approvalAuto, description: labels.approvalAutoDescription };
  }
  if (id === "full") {
    return { name: labels.approvalFull, description: labels.approvalFullDescription };
  }
  return { name: labels.approvalAsk, description: labels.approvalAskDescription };
}

function ApprovalHeader({ state }: { state: ComposerState }) {
  const [expanded, setExpanded] = useState(false);
  const { labels } = state;
  return (
    <div className="px-[10px] py-[5px] text-[14px] leading-5 text-muted-foreground">
      <div className="flex items-center justify-between gap-1">
        {labels.approvalTitle}
        <button
          type="button"
          className={cn(chatButton, "h-auto text-inherit hover:underline")}
          aria-expanded={state.options.onLearnMore ? undefined : expanded}
          onClick={state.options.onLearnMore ?? (() => setExpanded(!expanded))}
        >
          {labels.learnMore}
        </button>
      </div>
      {expanded && <p>{labels.approvalHint}</p>}
    </div>
  );
}

function ComposerApproval({ state }: { state: ComposerState }) {
  const { name } = policyCopy(state.approval, state.labels);
  const Icon = POLICY_ICONS[state.approval];
  return (
    <ComposerMenu
      kind="approval"
      state={state}
      label={name}
      title={name}
      busy={state.busy}
      className={cn(
        "shrink-0 pr-3 pl-[10px] text-muted-foreground @max-[430px]:w-[34px] @max-[430px]:px-0",
        state.approval === "full" && "text-destructive",
      )}
      header={<ApprovalHeader state={state} />}
      choices={() =>
        POLICY_IDS.map((id) => {
          const copy = policyCopy(id, state.labels);
          const PolicyIcon = POLICY_ICONS[id];
          return {
            id,
            name: copy.name,
            description: copy.description,
            logo: (
              <PolicyIcon
                className={id === "full" ? "text-destructive" : undefined}
                strokeWidth={1.5}
              />
            ),
            danger: id === "full",
            checked: state.approval === id,
            choose: () => {
              state.approve(id);
              state.setMenu(null);
            },
          };
        })
      }
    >
      {state.busy ? (
        <LoaderCircle size={19} className="motion-safe:animate-spin" />
      ) : (
        <Icon size={19} />
      )}
      <span className="@max-[430px]:hidden">{name}</span>
    </ComposerMenu>
  );
}

function ComposerModel({ state }: { state: ComposerState }) {
  if (!state.model) return null;
  const name = state.model.name;
  return (
    <ComposerMenu
      kind="model"
      state={state}
      label={name}
      title={name}
      className="max-w-[48%] px-[9px] text-card-foreground @max-[300px]:gap-0 @max-[300px]:px-1"
      choices={() =>
        state.options.models.map((model) => ({
          ...model,
          checked: state.model?.id === model.id,
          choose: () => {
            state.pickModel(model);
            state.setMenu(null);
          },
        }))
      }
    >
      <bdi className="truncate">{name}</bdi>
      <ChevronDown
        size={16}
        className={cn("text-muted-foreground", state.menu === "model" && "rotate-180")}
      />
    </ComposerMenu>
  );
}

function ComposerActions({ state }: { state: ComposerState }) {
  const { labels, options } = state;
  const locked = Boolean(options.disabled || options.readOnly);
  return (
    <>
      <ComposerMenu
        kind="add"
        state={state}
        label={labels.add}
        className={chatIconButton}
        choices={() => toolChoices(state)}
      >
        <Plus size={20} />
      </ComposerMenu>
      <ComposerApproval state={state} />
      <span className="flex-1" />
      {state.recording ? (
        <ComposerVoice state={state} />
      ) : (
        <>
          <ComposerModel state={state} />
          {options.dictation && (
            <button
              type="button"
              aria-label={labels.voice}
              disabled={locked}
              onClick={state.record}
              className={cn(chatButton, chatIconButton)}
            >
              <Mic size={19} />
            </button>
          )}
          <button
            type="button"
            aria-label={labels.send}
            disabled={!state.canSend}
            onClick={state.send}
            className={cn(chatButton, chatSendButton, "ml-[2px]")}
          >
            <ArrowUp size={19} />
          </button>
        </>
      )}
    </>
  );
}
function appChoices(state: ComposerState) {
  return state.options.apps.map((app, index) => ({
    ...app,
    group: index === 0 ? state.labels.appsGroup : undefined,
    checked: state.connected.includes(app.id),
    choose: () => state.toggleApp(app),
  }));
}

function folderChoices(state: ComposerState) {
  return state.options.folders.map((name, index) => ({
    id: name,
    name,
    group: index === 0 ? state.labels.folder : undefined,
    logo: <ComposerFolderMark />,
    checked: name === state.folder,
    choose: () => {
      state.pickFolder(name);
      state.setMenu(null);
    },
  }));
}

function FolderFootMenu({ state }: { state: ComposerState }) {
  const { labels } = state;
  const folder = state.folder ?? labels.folder;
  return (
    <ComposerMenu
      state={state}
      kind="folder"
      label={folder}
      title={folder}
      choices={() => folderChoices(state)}
      className="h-8 px-[9px] text-inherit"
    >
      <ComposerFolderMark />
      <bdi className="truncate">
        {state.folder ?? (
          <>
            <span className="@max-[300px]:hidden">{labels.folder}</span>
            <span className="hidden @max-[300px]:inline">{labels.folderShort}</span>
          </>
        )}
      </bdi>
    </ComposerMenu>
  );
}

function AppsFootMenu({ state }: { state: ComposerState }) {
  const { apps } = state.options;
  const { labels } = state;
  return (
    <ComposerMenu
      state={state}
      kind="apps"
      label={labels.apps}
      choices={() => appChoices(state)}
      className="ml-auto h-8 shrink-0 gap-3 px-[9px] text-inherit @max-[300px]:gap-2 @max-[300px]:px-1"
    >
      <span>{labels.apps}</span>
      <span aria-hidden className="flex items-center gap-[7px] empty:hidden @max-[230px]:hidden">
        {apps.slice(0, 3).map(
          (app) =>
            app.logo && (
              <span key={app.id} className="grid size-4 place-items-center [&>svg]:size-full">
                {app.logo}
              </span>
            ),
        )}
      </span>
    </ComposerMenu>
  );
}

function ComposerFoot({ state }: { state: ComposerState }) {
  const { folders, apps } = state.options;
  return (
    <div
      data-slot="composer-foot"
      className="flex h-[43px] min-w-0 items-center gap-2 px-[7px] text-[14.5px] leading-5 text-muted-foreground @max-[360px]:text-[13px]"
    >
      {folders.length > 0 && <FolderFootMenu state={state} />}
      {apps.length > 0 && <AppsFootMenu state={state} />}
    </div>
  );
}
const blue = "oklch(from var(--ui-info,var(--primary)) 0.7 0.17 250)";

function ComposerFolderMark() {
  return (
    <svg aria-hidden viewBox="0 0 20 20" width="20" height="20" fill={blue}>
      <path d="M2.5 4.7A2.7 2.7 0 0 1 5.2 2H8l2.4 2.6h4.4a2.7 2.7 0 0 1 2.7 2.7v6h-15Z" />
      <path
        fill="oklch(from var(--ui-info,var(--primary)) 0.8 0.14 225)"
        d="M1.2 11.2Q.8 9 3 9h14q2.2 0 1.8 2.2l-.8 4q-.5 2.8-3.6 2.8H5.6q-3.1 0-3.6-2.8Z"
      />
    </svg>
  );
}
interface ComposerPopupProps {
  state: ComposerState;
  kind: NonNullable<ComposerState["menu"]>;
  label: string;
  className: string;
  title?: string;
  children: ReactNode;
  choices: () => ComposerChoice[];
  header?: ReactNode;
  busy?: boolean;
}
function ComposerPopupBody(props: ComposerPopupProps) {
  const { kind, label, header, choices } = props;
  const focus = useRef<HTMLDivElement>(null);
  const wide = kind === "add";
  const approval = kind === "approval";
  const align = kind === "model" || kind === "apps" ? "end" : "start";
  return (
    <Popover.Portal>
      <Popover.Positioner
        className="z-(--ui-z-popover)"
        anchor={wide ? props.state.anchor : undefined}
        side="top"
        align={align}
        sideOffset={wide ? 7 : 1}
        collisionPadding={8}
      >
        <Popover.Popup
          data-slot="composer-menu"
          aria-label={label}
          initialFocus={focus}
          className={cn(
            chatPanel,
            wide
              ? "@container w-(--anchor-width) max-h-[min(360px,var(--available-height))] rounded-4xl"
              : "max-h-[min(247px,var(--available-height))]",
            approval && "w-[568px]",
            !wide && !approval && "w-[316px]",
          )}
        >
          {header}
          <ComposerPanel
            label={label}
            focusRef={focus}
            choices={choices()}
            stacked={approval}
            menu={wide || kind === "apps"}
          />
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  );
}
function ComposerMenu(props: ComposerPopupProps) {
  const { kind, state, title, busy, label, className, children } = props;
  const disabled = Boolean(state.options.disabled);
  const open = !disabled && state.menu === kind;
  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        if (disabled) return;
        if (next && kind === "approval") state.request();
        state.setMenu((old) => (next ? kind : old === kind ? null : old));
      }}
    >
      <Popover.Trigger
        disabled={disabled}
        aria-label={label}
        title={title}
        aria-busy={busy || undefined}
        aria-haspopup={kind === "apps" || kind === "add" ? "menu" : "listbox"}
        className={cn(chatButton, className)}
        onKeyDown={(e) => {
          if (disabled) return;
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            if (kind === "approval") state.request();
            state.setMenu(kind);
          }
        }}
      >
        {children}
      </Popover.Trigger>
      <ComposerPopupBody {...props} />
    </Popover.Root>
  );
}
const DEFAULT_CHAT_COMPOSER_LABELS: ChatComposerLabels = {
  message: "消息",
  placeholder: "输入消息…",
  add: "添加附件",
  voice: "语音输入",
  send: "发送消息",
  discardVoice: "放弃录音",
  useVoice: "使用录音",
  listening: "正在听写",
  sent: "已发送消息",
  modelSelected: (name) => `已选择 ${name}`,
  folder: "在文件夹中工作",
  folderShort: "文件夹",
  folderDescription: "为当前对话选择文件夹",
  folderSelected: (name) => `已选择 ${name}`,
  folderLeft: "已离开文件夹",
  apps: "连接应用",
  appsGroup: "应用",
  appConnected: (name) => `已连接 ${name}`,
  appDisconnected: (name) => `已断开 ${name}`,
  plan: "计划模式",
  planEnable: "开启计划模式",
  planDisable: "关闭计划模式",
  planOn: "计划模式已开启",
  planOff: "计划模式已关闭",
  approvalTitle: "如何批准操作？",
  learnMore: "了解更多",
  approvalHint: "发送消息时，助手会收到选中的审批策略。请仅对可信的工作区开放完全访问权限。",
  approvalAsk: "请求批准",
  approvalAskDescription: "编辑工作区外的文件或访问网络前，始终先询问。",
  approvalAuto: "代我批准",
  approvalAutoDescription: "仅在操作可能带来风险时询问。",
  approvalFull: "完全访问",
  approvalFullDescription: "允许访问网络和计算机上的所有文件。",
};
interface ComposerChoice {
  id: string;
  name: string;
  logo?: ReactNode;
  description?: string;
  group?: string;
  checked?: boolean;
  danger?: boolean;
  choose: () => void;
}
interface ComposerListProps {
  label: string;
  choices: readonly ComposerChoice[];
  menu: boolean;
  focusRef: RefObject<HTMLDivElement | null>;
  stacked: boolean;
}
function OptionFace({ choice, stacked }: { choice: ComposerChoice; stacked: boolean }) {
  return (
    <>
      {choice.logo && (
        <span
          aria-hidden
          className="grid size-5 shrink-0 place-items-center text-muted-foreground [&>svg]:size-full"
        >
          {choice.logo}
        </span>
      )}
      <span
        className={cn(
          "flex min-w-0 flex-1 gap-x-3",
          stacked
            ? "flex-col gap-0.5"
            : "items-center @max-[360px]:flex-col @max-[360px]:items-stretch",
        )}
      >
        <bdi className={cn("min-w-0 truncate", choice.danger && "text-destructive")}>
          {choice.name}
        </bdi>
        {choice.description && (
          <span
            className={cn(
              "min-w-0 text-[14px] leading-5 text-muted-foreground",
              !stacked && "truncate @max-[360px]:whitespace-normal",
            )}
          >
            {choice.description}
          </span>
        )}
      </span>
      {choice.checked && <Check aria-hidden size={17} className="shrink-0" />}
    </>
  );
}
function ComposerRow({
  choice,
  menu,
  stacked,
  active,
  id,
  hover,
}: {
  choice: ComposerChoice;
  menu: boolean;
  stacked: boolean;
  active: boolean;
  id: string;
  hover: () => void;
}) {
  return (
    <>
      {choice.group && (
        <div
          aria-hidden
          className="px-[10px] pt-1.5 pb-1 text-[14px] leading-5 text-muted-foreground"
        >
          {choice.group}
        </div>
      )}
      <button
        type="button"
        id={id}
        tabIndex={-1}
        title={choice.name}
        role={menu ? (choice.checked === undefined ? "menuitem" : "menuitemcheckbox") : "option"}
        aria-selected={menu ? undefined : !!choice.checked}
        aria-checked={menu ? choice.checked : undefined}
        data-highlighted={active ? "" : undefined}
        className={cn(chatOption, stacked && "min-h-[58px] items-start py-2")}
        onPointerMove={hover}
        onMouseDown={(e) => e.preventDefault()}
        onClick={choice.choose}
      >
        <OptionFace choice={choice} stacked={stacked} />
      </button>
    </>
  );
}
function nextChoice(key: string, current: number, count: number) {
  switch (key) {
    case "Home":
      return 0;
    case "End":
      return count - 1;
    case "ArrowDown":
      return (current + 1) % count;
    case "ArrowUp":
      return (current + count - 1) % count;
  }
}
function ComposerPanel({ label, choices, menu, focusRef, stacked }: ComposerListProps) {
  const uid = useId();
  const [cursor, setCursor] = useState(() =>
    menu
      ? 0
      : Math.max(
          0,
          choices.findIndex((c) => c.checked),
        ),
  );
  const active = Math.min(cursor, choices.length - 1);
  function navigate(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choices[active]?.choose();
      return;
    }
    const next = nextChoice(e.key, active, choices.length);
    if (next === undefined) return;
    e.preventDefault();
    setCursor(next);
    document.getElementById(`${uid}-${next}`)?.scrollIntoView?.({ block: "nearest" });
  }
  const list = {
    ref: focusRef,
    tabIndex: -1,
    "aria-label": label,
    "aria-activedescendant": `${uid}-${active}`,
    onKeyDown: navigate,
    className: "outline-none",
  };
  const rows = choices.map((choice, i) => (
    <ComposerRow
      key={choice.id}
      choice={choice}
      menu={menu}
      stacked={stacked}
      active={i === active}
      id={`${uid}-${i}`}
      hover={() => setCursor(i)}
    />
  ));
  return (
    <div role={menu ? "menu" : "listbox"} {...list}>
      {rows}
    </div>
  );
}
type ComposerMenuKind = "model" | "approval" | "apps" | "folder" | "add" | null;
const NO_WORDS: readonly string[] = [];
function useDraft(options: ComposerOptions) {
  const { dictation } = options;
  const field = useRef<HTMLTextAreaElement>(null);
  const [message, setMessage] = useControllable(
    options.value,
    options.defaultValue ?? "",
    options.onValueChange,
  );
  const [voice, setVoice] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const words = useMemo(
    () => dictation?.match(/[\p{Script=Han}]|[^\p{Script=Han}\s]+\s*|\s+/gu) ?? NO_WORDS,
    [dictation],
  );
  const recording = progress !== null;
  useEffect(() => {
    if (progress === null || progress >= words.length) return;
    const timer = window.setTimeout(() => setProgress(progress + 1), 260);
    return () => window.clearTimeout(timer);
  }, [progress, words.length]);
  const tokens = recording ? words.slice(0, progress) : [];
  const heard = tokens.join("");
  function finish(apply: boolean) {
    if (apply && heard) {
      setMessage(message ? `${message} ${heard}` : heard);
      setVoice(true);
    }
    setProgress(null);
    field.current?.focus();
  }
  function edit(value: string) {
    setMessage(value);
    if (!value) setVoice(false);
  }
  function record() {
    setProgress(1);
    field.current?.focus();
  }
  return { message, edit, voice, field, recording, heard, tokens, record, finish };
}
function useEscapeCancel(
  anchor: React.RefObject<HTMLDivElement | null>,
  draft: ReturnType<typeof useDraft>,
  menu: ComposerMenuKind,
) {
  useEffect(() => {
    if (!draft.recording || menu) return;
    const element = anchor.current!;
    function cancel(event: globalThis.KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      draft.finish(false);
    }
    element.addEventListener("keydown", cancel);
    return () => element.removeEventListener("keydown", cancel);
  }, [anchor, draft, menu]);
}
function useComposerState(options: ComposerOptions) {
  const anchor = useRef<HTMLDivElement>(null);
  const [menu, setMenu] = useState<ComposerMenuKind>(null);
  const draft = useDraft(options);
  useEscapeCancel(anchor, draft, menu);
  const settings = useChoices(options);
  const permissions = usePermissions(options);
  const text = draft.message.trim();
  const locked = Boolean(options.disabled || options.readOnly);
  const canSend = !!text && !draft.recording && !locked;
  function send() {
    if (!canSend) return;
    options.onSend?.(text, {
      model: settings.model?.id ?? null,
      folder: settings.folder,
      apps: settings.connected,
      approval: permissions.approval,
      plan: permissions.plan,
      source: draft.voice ? "voice" : "typed",
    });
    draft.edit("");
    settings.say(options.labels.sent);
    draft.field.current?.focus();
  }
  return {
    options,
    labels: options.labels,
    anchor,
    menu,
    setMenu,
    ...draft,
    ...settings,
    ...permissions,
    send,
    canSend,
  };
}
type ComposerState = ReturnType<typeof useComposerState>;
function toolChoices(state: ComposerState): ComposerChoice[] {
  const { labels, options } = state;
  const choices: ComposerChoice[] = [];
  if (options.onAttach) {
    for (const tool of options.tools) {
      choices.push({
        id: tool.id,
        name: tool.name,
        logo: tool.logo,
        description: tool.description,
        group: tool.group,
        choose: () => {
          options.onAttach?.(tool.id);
          state.setMenu(null);
        },
      });
    }
  }
  if (options.tray && options.folders.length > 0) {
    choices.push({
      id: "folder",
      name: labels.folder,
      logo: <Folder strokeWidth={1.5} />,
      description: labels.folderDescription,
      choose: () => state.setMenu("folder"),
    });
  }
  choices.push({
    id: "plan",
    name: labels.plan,
    logo: <ListChecks strokeWidth={1.5} />,
    description: state.plan ? labels.planDisable : labels.planEnable,
    checked: state.plan,
    choose: () => {
      const next = !state.plan;
      state.setPlan(next);
      state.setMenu(null);
      state.say(next ? labels.planOn : labels.planOff);
    },
  });
  if (!options.tray && options.apps.length > 0) choices.push(...appChoices(state));
  return choices;
}
const bars = Array.from({ length: 16 }, (_, i) => (
  <span
    key={i}
    className="w-[2.5px] shrink-0 rounded-full bg-current"
    style={{
      height: 3 + Math.round(17 * Math.abs(Math.sin(i * 0.43) * Math.cos(i * 1.9))),
      animationDelay: `calc(var(--ui-duration-slow) * ${-i / 8})`,
    }}
  />
));

function ComposerVoice({ state }: { state: ComposerState }) {
  const { labels } = state;
  return (
    <>
      <span
        aria-hidden
        data-slot="composer-voice"
        className="mx-[6px] flex h-7 min-w-0 items-center justify-end gap-[3.5px] overflow-hidden text-[oklch(from_var(--ui-info,var(--primary))_0.62_0.16_250)]"
      >
        {bars}
      </span>
      <button
        type="button"
        aria-label={labels.discardVoice}
        className={cn(chatButton, chatIconButton, "ring-1 ring-border")}
        onClick={() => state.finish(false)}
      >
        <X size={19} />
      </button>
      <button
        type="button"
        aria-label={labels.useVoice}
        className={cn(chatButton, chatSendButton, "ml-[2px]")}
        onClick={() => state.finish(true)}
      >
        <Check size={19} />
      </button>
    </>
  );
}
function ComposerHeard({ state }: { state: ComposerState }) {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = box.current!;
    el.scrollTop = el.scrollHeight;
  });
  return (
    <div
      ref={box}
      aria-hidden
      dir="auto"
      data-slot="composer-heard"
      className="pointer-events-none absolute inset-0 overflow-hidden whitespace-pre-wrap [overflow-wrap:anywhere]"
    >
      {state.message && `${state.message} `}
      {state.tokens.map((word, i) => (
        <b className="inline-block max-w-full font-normal text-muted-foreground" key={i}>
          {word}
        </b>
      ))}
    </div>
  );
}

interface FieldProps {
  state: ComposerState;
  placeholder: string;
  id: string;
  errorId?: string;
}

function ComposerTextarea({ state, placeholder, id, errorId }: FieldProps) {
  const { field, recording, message, heard, options, labels } = state;
  const value = recording ? [message, heard].filter(Boolean).join(" ") : message;
  const isReadOnly = recording || Boolean(options.readOnly);
  return (
    <textarea
      id={id}
      ref={field}
      rows={1}
      data-slot="composer-message"
      aria-label={labels.message}
      placeholder={recording ? "" : placeholder}
      dir="auto"
      disabled={options.disabled}
      readOnly={isReadOnly}
      required={options.required}
      aria-required={options.required || undefined}
      aria-invalid={options.error ? true : undefined}
      aria-describedby={errorId}
      value={value}
      onChange={(e) => {
        if (!isReadOnly) state.edit(e.target.value);
      }}
      onKeyDown={(e) => {
        if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing || recording) return;
        e.preventDefault();
        state.send();
      }}
      className={cn(
        "absolute inset-0 m-0 block h-full w-full resize-none appearance-none overflow-y-auto rounded-none border-0 bg-transparent p-0 font-sans text-[length:inherit] leading-[inherit] text-card-foreground shadow-none outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-60",
        recording && "overflow-hidden text-transparent caret-transparent",
      )}
    />
  );
}

function ComposerField(props: FieldProps) {
  const { recording, message, heard } = props.state;
  const value = recording ? [message, heard].filter(Boolean).join(" ") : message;
  return (
    <div
      data-slot="composer-field"
      className="relative mx-[5px] grid min-h-[49px] text-[16px] leading-[24px]"
    >
      <div
        aria-hidden
        dir="auto"
        className="invisible col-start-1 row-start-1 max-h-40 overflow-hidden whitespace-pre-wrap [overflow-wrap:anywhere]"
      >
        {value}
        {"\u200b"}
      </div>
      <ComposerTextarea {...props} />
      {recording && <ComposerHeard state={props.state} />}
    </div>
  );
}

function ComposerWrite({
  state,
  placeholder,
  errorId,
}: {
  state: ComposerState;
  placeholder: string;
  errorId?: string;
}) {
  const id = useId();
  const { anchor, labels } = state;
  return (
    <div
      ref={anchor}
      data-slot="composer-write"
      className={cn(
        "relative rounded-4xl bg-card px-[12px] pt-[17px] pb-[12px] shadow-xs has-[textarea:focus-visible]:ring-1 has-[textarea:focus-visible]:ring-ring",
        state.options.error && "ring-1 ring-destructive",
      )}
    >
      <label htmlFor={id} className="absolute inset-0 cursor-text rounded-[inherit]">
        <span className="sr-only">{labels.message}</span>
      </label>
      <ComposerField state={state} placeholder={placeholder} id={id} errorId={errorId} />
      <div
        data-slot="composer-tools"
        className="pointer-events-none relative mt-[17px] flex min-w-0 items-center gap-[5px] @max-[340px]:text-[14px] [&_button:enabled]:pointer-events-auto"
      >
        <ComposerActions state={state} />
      </div>
    </div>
  );
}
const EMPTY_MODELS: readonly ChatComposerModel[] = [];
const EMPTY_APPS: readonly ChatComposerApp[] = [];
const EMPTY_FOLDERS: readonly string[] = [];
const EMPTY_TOOLS: readonly ChatComposerTool[] = [];

const COMPOSER_ROOT_CLS =
  "bg-[color-mix(in_srgb,var(--ui-card,var(--card))_96%,var(--ui-foreground,var(--foreground)))] dark:bg-background";

function nativeComposerDivProps(props: ChatComposerProps) {
  const {
    className: _c,
    foot: _ft,
    value: _v,
    defaultValue: _dv,
    onValueChange: _ovc,
    placeholder: _ph,
    disabled: _dis,
    readOnly: _ro,
    required: _req,
    error: _err,
    models: _ms,
    model: _m,
    defaultModel: _dm,
    onModelChange: _omc,
    dictation: _dic,
    onSend: _os,
    tools: _ts,
    onAttach: _oa,
    approval: _ap,
    defaultApproval: _dap,
    onApprovalChange: _oac,
    onRequestApproval: _ora,
    approvalLoading: _al,
    onLearnMore: _olm,
    plan: _p,
    defaultPlan: _dp,
    onPlanChange: _opc,
    folders: _fs,
    folder: _f,
    defaultFolder: _df,
    onFolderChange: _ofc,
    apps: _as,
    connectedApps: _ca,
    defaultConnectedApps: _dca,
    onConnectedAppsChange: _ocac,
    tray: _tr,
    labels: _lb,
    ...rest
  } = props;
  return rest;
}

function toComposerOptions(props: ChatComposerProps, labels: ChatComposerLabels): ComposerOptions {
  return {
    ...props,
    models: props.models ?? EMPTY_MODELS,
    apps: props.apps ?? EMPTY_APPS,
    folders: props.folders ?? EMPTY_FOLDERS,
    tools: props.tools ?? EMPTY_TOOLS,
    tray: props.tray ?? true,
    labels,
  };
}

function composerDataAttrs(props: ChatComposerProps, recording: boolean) {
  return {
    "data-slot": "chat-composer",
    "data-recording": recording || undefined,
    "data-disabled": props.disabled || undefined,
    "data-readonly": props.readOnly || undefined,
    "data-invalid": props.error ? "" : undefined,
  };
}

export function ChatComposer(props: ChatComposerProps) {
  const errorId = useId();
  const labels = useMemo(
    () => ({ ...DEFAULT_CHAT_COMPOSER_LABELS, ...props.labels }),
    [props.labels],
  );
  const options = toComposerOptions(props, labels);
  const state = useComposerState(options);
  const showTray = options.tray && (options.apps.length > 0 || options.folders.length > 0);
  const liveText = state.recording ? labels.listening : state.notice;

  return (
    <div
      {...nativeComposerDivProps(props)}
      {...composerDataAttrs(props, state.recording)}
      className={cn(chatComposerVariants, chatCard, COMPOSER_ROOT_CLS, props.className)}
    >
      <style>{chatMotion}</style>
      <span aria-live="polite" className="sr-only">
        {liveText}
      </span>
      <ComposerWrite
        state={state}
        placeholder={props.placeholder ?? labels.placeholder}
        errorId={props.error ? errorId : undefined}
      />
      {props.error && (
        <p
          id={errorId}
          role="alert"
          data-slot="composer-error"
          className="m-0 px-3 pt-1.5 pb-1 text-xs text-destructive"
        >
          {props.error}
        </p>
      )}
      {showTray && <ComposerFoot state={state} />}
      {props.foot}
    </div>
  );
}
