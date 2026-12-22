// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * TriggerMenu：光标锚定多触发符检索浮层。
 * 支持内置单行/多行文本框，也可直接包裹 PromptInput 自动挂载至其内部输入元素。
 */

import { cn } from "@/lib/utils";
import {
  TriggerMenu as SdkTriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuItem,
  TriggerMenuItemIcon,
  TriggerMenuList,
  TriggerMenuStatus,
  textFieldAdapter,
  type TextEditorAdapter,
  type TriggerDefinition,
  type TriggerMenuDataItem,
} from "@ui-sdk/react/trigger-menu";
import { cva } from "class-variance-authority";
import { FileCode2, Hash, Terminal } from "lucide-react";
import {
  type CSSProperties,
  type ChangeEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const DEFAULT_TRIGGER_MENU_LABELS: TriggerMenuLabels = {
  empty: "没有匹配项",
  input: "触发式输入框",
  placeholder: "键入 @ 引用文件或 / 调用指令…",
};

export const triggerFieldVariants = cva(
  "w-full rounded-2xl border border-solid border-border/90 bg-card px-4 py-3 font-sans text-sm text-foreground shadow-[0_8px_24px_-16px_rgba(15,23,42,0.14)] transition-[border-color,box-shadow] duration-(--ui-duration-fast) outline-none placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-destructive dark:border-white/12",
  {
    variants: {
      multiline: {
        true: "min-h-22 resize-y leading-relaxed",
        false: "h-10",
      },
    },
    defaultVariants: {
      multiline: true,
    },
  },
);

export const TRIGGER_POPUP_CLASS =
  "z-(--ui-z-popover) min-w-60 max-w-xs overflow-hidden rounded-2xl border border-solid border-border/85 bg-popover/96 p-1.5 text-popover-foreground shadow-[0_18px_46px_-14px_rgba(15,23,42,0.2),0_2px_8px_rgba(15,23,42,0.05)] backdrop-blur-xl outline-none transition-[opacity,transform] duration-(--ui-duration-fast) data-[starting-style]:scale-98 data-[starting-style]:opacity-0 data-[ending-style]:scale-98 data-[ending-style]:opacity-0 dark:border-white/12 dark:shadow-[0_24px_54px_-12px_rgba(0,0,0,0.75)]";

export const TRIGGER_LIST_CLASS = "flex max-h-60 flex-col gap-0.5 overflow-y-auto outline-none";

export const TRIGGER_ITEM_CLASS =
  "flex cursor-pointer items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 font-sans text-xs text-popover-foreground transition-colors outline-none select-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-45";

export const TRIGGER_EMPTY_CLASS =
  "px-3 py-4 text-center font-sans text-xs text-muted-foreground empty:hidden";

export const TRIGGER_GROUP_HEADER_CLASS =
  "px-2.5 pt-1.5 pb-1 font-mono text-[10px] font-medium tracking-wide text-muted-foreground uppercase";
export interface TriggerMenuItemOption {
  value: string;
  label: string;
  description?: string;
  badge?: string;
  icon?: ReactNode;
  keywords?: string[];
  disabled?: boolean;
  insertText?: string;
}

export interface TriggerMenuSource {
  char: string;
  type?: string;
  groupLabel?: string;
  boundary?: "start" | "line" | "word" | "anywhere";
  items: TriggerMenuItemOption[];
}

export interface TriggerMenuSelectPayload {
  value: string;
  trigger: string;
  item?: TriggerMenuItemOption;
}

/** 组件内部生成的全部文案 */
export interface TriggerMenuLabels {
  /** 当前触发符下没有匹配项时的提示 */
  empty: string;
  /** 内置输入框的默认无障碍名称（ariaLabel 优先） */
  input: string;
  /** 内置输入框的默认占位文案（placeholder 优先） */
  placeholder: string;
}

export interface TriggerMenuProps {
  /** 触发规则列表（如 @ 文件、/ 指令、# 标签） */
  triggers: TriggerMenuSource[];
  /** 包裹自定义输入器（如 PromptInput）时自动绑定内部文本框；省略时渲染内置输入区 */
  children?: ReactNode;
  /** 受控文本值（仅内置输入模式） */
  value?: string;
  /** 非受控初始文本值（仅内置输入模式） */
  defaultValue?: string;
  /** 文本变化回调（仅内置输入模式） */
  onValueChange?: (value: string) => void;
  /** 选中建议项回调 */
  onSelect?: (payload: TriggerMenuSelectPayload) => void;
  /** 受控浮层开关 */
  open?: boolean;
  /** 浮层开关变化回调 */
  onOpenChange?: (open: boolean) => void;
  /** 内置输入是否采用多行文本框，默认 true */
  multiline?: boolean;
  /** 内置输入占位文案 */
  placeholder?: string;
  /** 内置输入框无障碍名称 */
  ariaLabel?: string;
  /** 是否禁用内置输入 */
  disabled?: boolean;
  /** 内置输入是否只读 */
  readOnly?: boolean;
  /** 内置输入是否必填 */
  required?: boolean;
  /** 内置输入的错误提示；提供时输入框标记 aria-invalid 并以 aria-describedby 关联 */
  error?: ReactNode;
  /** 覆盖组件内部文案 */
  labels?: Partial<TriggerMenuLabels>;
  /** 浮层首选弹出方向 */
  side?: "top" | "bottom";
  className?: string;
  style?: CSSProperties;
}
type NativeField = HTMLInputElement | HTMLTextAreaElement;

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

const TEXT_FIELD_SELECTOR =
  'textarea, input:not([type]), input[type="text"], input[type="search"], input[type="url"], input[type="email"], input[type="tel"], input[type="password"]';

const createInteractiveFieldAdapter = (field: NativeField): TextEditorAdapter => {
  const base = textFieldAdapter(field);
  let replacing = false;
  let hadBeforeInput = false;
  const markBeforeInput = () => {
    hadBeforeInput = true;
  };

  return {
    ...base,
    replace(range, content) {
      replacing = true;
      try {
        base.replace(range, content);
      } finally {
        replacing = false;
      }
    },
    subscribe(listener) {
      field.addEventListener("beforeinput", markBeforeInput, true);
      const unsub = base.subscribe((change) => {
        if (change.type === "input") {
          const promoteUser = !change.user && !replacing && hadBeforeInput;
          hadBeforeInput = false;
          listener(promoteUser ? { ...change, user: true } : change);
          return;
        }
        listener(change);
      });
      return () => {
        field.removeEventListener("beforeinput", markBeforeInput, true);
        unsub();
      };
    },
  };
};

const useFieldAdapter = (syncKey?: unknown) => {
  const [editor, setEditor] = useState<TextEditorAdapter | undefined>(undefined);
  const hostNodeRef = useRef<HTMLDivElement | null>(null);

  const syncField = useCallback((host: HTMLDivElement | null) => {
    if (!host) {
      setEditor(undefined);
      return;
    }
    const field = host.querySelector<NativeField>(TEXT_FIELD_SELECTOR);
    setEditor((prev) => {
      if (!field) return undefined;
      return prev?.element === field ? prev : createInteractiveFieldAdapter(field);
    });
  }, []);

  const hostRef = useCallback(
    (host: HTMLDivElement | null) => {
      hostNodeRef.current = host;
      syncField(host);
    },
    [syncField],
  );

  useIsoLayoutEffect(() => {
    syncField(hostNodeRef.current);
  }, [syncField, syncKey]);

  return { hostRef, editor };
};
const buildItemLookup = (sources: TriggerMenuSource[]) => {
  const map = new Map<string, TriggerMenuItemOption>();
  for (const src of sources) {
    for (const item of src.items) {
      map.set(`${src.char}:${item.value}`, item);
    }
  }
  return map;
};

const toTriggerDefinitions = (sources: TriggerMenuSource[]): TriggerDefinition[] =>
  sources.map((src) => ({
    char: src.char,
    type: src.type,
    boundary: src.boundary,
    insert: (item) => {
      const custom = src.items.find((opt) => opt.value === String(item.value))?.insertText;
      return custom ?? `${src.char}${item.label} `;
    },
    items: src.items.map((opt) => ({
      value: opt.value,
      label: opt.label,
      keywords: opt.keywords,
      disabled: opt.disabled,
    })),
  }));

const DefaultTriggerIcon = ({ triggerChar }: { triggerChar?: string }) => {
  if (triggerChar === "/") return <Terminal className="size-3.5 text-info" />;
  if (triggerChar === "#") return <Hash className="size-3.5 text-muted-foreground" />;
  return <FileCode2 className="size-3.5 text-muted-foreground" />;
};

const SuggestionRowContent = ({
  raw,
  meta,
  triggerChar,
}: {
  raw: TriggerMenuDataItem;
  meta?: TriggerMenuItemOption;
  triggerChar?: string;
}) => (
  <>
    <div className="flex min-w-0 items-center gap-2">
      <TriggerMenuItemIcon className="inline-flex shrink-0 items-center justify-center">
        {meta?.icon ?? <DefaultTriggerIcon triggerChar={triggerChar} />}
      </TriggerMenuItemIcon>
      <div className="flex min-w-0 flex-col">
        <span className="truncate font-medium">{raw.label}</span>
        {meta?.description && (
          <span className="truncate text-[11px] text-muted-foreground">{meta.description}</span>
        )}
      </div>
    </div>
    {meta?.badge && (
      <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
        {meta.badge}
      </span>
    )}
  </>
);

const BuiltinTriggerField = ({
  p,
  multiline,
  labels,
}: {
  p: TriggerMenuProps;
  multiline: boolean;
  labels: TriggerMenuLabels;
}) => {
  const errorId = useId();
  const sharedProps = {
    "data-slot": "trigger-menu-input",
    "aria-label": p.ariaLabel ?? labels.input,
    "aria-invalid": p.error ? true : undefined,
    "aria-describedby": p.error ? errorId : undefined,
    placeholder: p.placeholder ?? labels.placeholder,
    disabled: p.disabled,
    readOnly: p.readOnly,
    required: p.required,
    ...(p.value !== undefined ? { value: p.value } : { defaultValue: p.defaultValue }),
    className: triggerFieldVariants({ multiline }),
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      p.onValueChange?.(e.currentTarget.value),
  };
  return (
    <>
      {multiline ? <textarea {...sharedProps} /> : <input type="text" {...sharedProps} />}
      {p.error && (
        <p
          id={errorId}
          data-slot="trigger-menu-error"
          className="m-0 mt-1.5 px-1 font-sans text-xs text-destructive"
        >
          {p.error}
        </p>
      )}
    </>
  );
};

const renderSuggestionList = (
  list: TriggerMenuDataItem[],
  trigger: string | null | undefined,
  itemLookup: Map<string, TriggerMenuItemOption>,
) =>
  list.map((raw) => (
    <TriggerMenuItem
      key={String(raw.value)}
      value={String(raw.value)}
      label={raw.label}
      disabled={raw.disabled}
      className={TRIGGER_ITEM_CLASS}
    >
      <SuggestionRowContent
        raw={raw}
        meta={itemLookup.get(`${trigger ?? ""}:${String(raw.value)}`)}
        triggerChar={trigger ?? undefined}
      />
    </TriggerMenuItem>
  ));

const TriggerPopupBody = ({
  side,
  emptyText,
  groupLookup,
  itemLookup,
}: {
  side?: "top" | "bottom";
  emptyText: string;
  groupLookup: Map<string, string | undefined>;
  itemLookup: Map<string, TriggerMenuItemOption>;
}) => {
  const groupHeaderId = useId();
  return (
    <TriggerMenuContent side={side ?? "bottom"} sideOffset={6} className={TRIGGER_POPUP_CLASS}>
      <TriggerMenuEmpty className={TRIGGER_EMPTY_CLASS}>
        {(state) => (state.empty && !state.loading ? emptyText : null)}
      </TriggerMenuEmpty>
      <TriggerMenuList className={TRIGGER_LIST_CLASS}>
        {(state) => {
          const groupLabel = state.trigger ? groupLookup.get(state.trigger) : undefined;
          const list = state.items as TriggerMenuDataItem[];
          const items = renderSuggestionList(list, state.trigger, itemLookup);
          if (!groupLabel || list.length === 0) return <>{items}</>;
          return (
            <fieldset
              aria-labelledby={groupHeaderId}
              className="m-0 flex min-w-0 flex-col gap-0.5 border-0 p-0"
            >
              <div id={groupHeaderId} role="presentation" className={TRIGGER_GROUP_HEADER_CLASS}>
                {groupLabel}
              </div>
              {items}
            </fieldset>
          );
        }}
      </TriggerMenuList>
    </TriggerMenuContent>
  );
};

export const TriggerMenu = (props: TriggerMenuProps) => {
  const multiline = props.multiline ?? true;
  const labels = useMemo(
    () => ({ ...DEFAULT_TRIGGER_MENU_LABELS, ...props.labels }),
    [props.labels],
  );
  const { hostRef, editor } = useFieldAdapter(props.children ?? multiline);
  const defs = useMemo(() => toTriggerDefinitions(props.triggers), [props.triggers]);
  const itemLookup = useMemo(() => buildItemLookup(props.triggers), [props.triggers]);
  const groupLookup = useMemo(
    () => new Map(props.triggers.map((s) => [s.char, s.groupLabel])),
    [props.triggers],
  );

  return (
    <div
      data-slot="trigger-menu"
      className={cn("relative w-full", props.className)}
      style={props.style}
    >
      <SdkTriggerMenu
        triggers={defs}
        editor={editor}
        open={props.open}
        onOpenChange={(next) => props.onOpenChange?.(next)}
        onSelect={(val, details) => {
          const item = itemLookup.get(`${details.trigger}:${String(val)}`);
          props.onSelect?.({ value: String(val), trigger: details.trigger, item });
        }}
      >
        <div ref={hostRef} className="w-full">
          {props.children ?? (
            <BuiltinTriggerField p={props} multiline={multiline} labels={labels} />
          )}
        </div>
        <div className="sr-only">
          <TriggerMenuStatus />
        </div>
        <TriggerPopupBody
          side={props.side}
          emptyText={labels.empty}
          groupLookup={groupLookup}
          itemLookup={itemLookup}
        />
      </SdkTriggerMenu>
    </div>
  );
};
