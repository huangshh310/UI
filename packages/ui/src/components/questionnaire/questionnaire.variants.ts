/**
 * Questionnaire 的样式定义：卡片容器、分段进度条、选项行与底部三列导航。
 */

export const QUESTIONNAIRE_ROOT_CLASS =
  "flex w-full flex-col gap-4 rounded-2xl border border-solid border-border/80 bg-card p-5 font-sans text-foreground shadow-xs dark:border-white/12";

export const QUESTIONNAIRE_PROGRESS_CLASS = "flex items-center gap-3";

export const QUESTIONNAIRE_SEGMENTS_CLASS = "flex flex-1 gap-1";

export const QUESTIONNAIRE_SEGMENT_BASE_CLASS =
  "h-1 flex-1 rounded-full transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none";

export const QUESTIONNAIRE_SEGMENT_FILLED_CLASS = "bg-primary";

export const QUESTIONNAIRE_SEGMENT_EMPTY_CLASS = "bg-foreground/10 dark:bg-foreground/15";

export const QUESTIONNAIRE_COUNTER_CLASS =
  "shrink-0 text-xs whitespace-nowrap text-muted-foreground tabular-nums";

export const QUESTIONNAIRE_FIELDSET_CLASS = "m-0 flex min-w-0 flex-col gap-3 border-0 p-0";

export const QUESTIONNAIRE_TITLE_CLASS = "text-[15px] leading-6 font-medium text-foreground";

export const QUESTIONNAIRE_DESCRIPTION_CLASS = "text-[13px] leading-5 text-muted-foreground";

export const QUESTIONNAIRE_OPTIONS_CLASS = "flex flex-col gap-1.5";

/** 选项行：行级点击，字母键位徽标在输入指示器之后 */
export const QUESTIONNAIRE_OPTION_CLASS =
  "group flex cursor-pointer items-start gap-2.5 rounded-xl border border-solid border-border/80 px-3 py-2.5 transition-colors duration-(--ui-duration-fast) hover:border-border hover:bg-accent/50 has-checked:border-foreground/30 has-checked:bg-secondary/55 has-focus-visible:ring-2 has-focus-visible:ring-ring motion-reduce:transition-none dark:border-white/12 dark:has-checked:border-white/28 dark:has-checked:bg-white/[0.06]";

export const QUESTIONNAIRE_NATIVE_INPUT_CLASS = "peer sr-only";

export const QUESTIONNAIRE_INDICATOR_BASE_CLASS =
  "mt-0.5 flex size-4 shrink-0 items-center justify-center border border-solid border-input bg-background transition-colors duration-(--ui-duration-fast) peer-checked:border-primary peer-checked:bg-primary motion-reduce:transition-none";

export const QUESTIONNAIRE_INDICATOR_RADIO_CLASS = "rounded-full";

export const QUESTIONNAIRE_INDICATOR_CHECKBOX_CLASS = "rounded-[5px]";

export const QUESTIONNAIRE_INDICATOR_DOT_CLASS =
  "size-1.5 rounded-full bg-primary-foreground opacity-0 transition-opacity duration-(--ui-duration-fast) peer-checked:opacity-100 motion-reduce:transition-none";

export const QUESTIONNAIRE_KEY_HINT_CLASS =
  "mt-px flex size-5 shrink-0 items-center justify-center rounded-md border border-solid border-border/80 font-mono text-[10px] leading-none text-muted-foreground group-has-checked:border-foreground/35 group-has-checked:text-foreground";

export const QUESTIONNAIRE_WRITE_IN_CLASS =
  "h-9 w-full appearance-none rounded-xl border border-solid border-border bg-background px-3 font-sans text-[13px] text-foreground outline-none transition-colors duration-(--ui-duration-fast) placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const QUESTIONNAIRE_TEXT_INPUT_CLASS = QUESTIONNAIRE_WRITE_IN_CLASS;

export const QUESTIONNAIRE_ERROR_CLASS =
  "flex items-center gap-1.5 text-[13px] leading-5 text-destructive";

export const QUESTIONNAIRE_NAV_CLASS = "grid grid-cols-3 items-center gap-2 pt-1";

export const QUESTIONNAIRE_BUTTON_BASE_CLASS =
  "h-8 appearance-none rounded-lg px-3 font-sans text-[13px] font-medium outline-none transition-all duration-(--ui-duration-fast) not-disabled:cursor-pointer focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-45 motion-reduce:transition-none";

export const QUESTIONNAIRE_PREV_BUTTON_CLASS =
  "justify-self-start border border-solid border-transparent bg-card shadow-xs text-foreground not-disabled:hover:bg-accent";

export const QUESTIONNAIRE_NEXT_BUTTON_CLASS =
  "justify-self-end border-0 bg-primary text-primary-foreground not-disabled:hover:opacity-90";

export const QUESTIONNAIRE_SKIP_BUTTON_CLASS =
  "justify-self-center border-0 bg-transparent text-muted-foreground not-disabled:hover:bg-accent/60 not-disabled:hover:text-foreground";

export const QUESTIONNAIRE_DONE_CLASS = "flex flex-col items-center gap-2 py-6 text-center";

export const QUESTIONNAIRE_DONE_ICON_CLASS =
  "flex size-10 items-center justify-center rounded-full bg-success/12 text-success dark:bg-success/18";

export const QUESTIONNAIRE_DONE_TITLE_CLASS = "text-[15px] font-medium text-foreground";
