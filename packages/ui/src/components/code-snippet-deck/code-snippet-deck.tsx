"use client";

/**
 * CodeSnippetDeck：同一个接口调用的多语言代码片段。
 *
 * 上方的页签切换语言，下方的参数面板编辑参数或点选预设并实时代入高亮，
 * 语言、参数值与自动换行均支持受控与非受控两种用法。
 */
import { Tabs } from "@base-ui/react/tabs";
import { cn } from "@matt-ui/utils";
import { useMemo, useState } from "react";
import {
  buildParameterDefaults,
  DEFAULT_CODE_SNIPPET_DECK_LABELS,
  isParameterModified,
} from "./code-snippet-deck.model.js";
import type {
  CodeSnippetDeckLabels,
  CodeSnippetDeckProps,
  CodeSnippetDeckVariant,
} from "./code-snippet-deck.types.js";
import {
  deckInnerVariants,
  deckOuterVariants,
  deckStageVariants,
} from "./code-snippet-deck.variants.js";
import { fillTemplate } from "./fill-template.js";
import { ParameterPanel } from "./snippet-params.js";
import { CodeStage, DeckHeader } from "./snippet-parts.js";

const EMPTY_PARAMETERS: NonNullable<CodeSnippetDeckProps["parameters"]> = [];

/** 受控 / 非受控双模状态 */
function useControllable<T>(controlled: T | undefined, initial: () => T, notify?: (v: T) => void) {
  const [inner, setInner] = useState(initial);
  const value = controlled === undefined ? inner : controlled;
  const set = (next: T) => {
    if (controlled === undefined) setInner(next);
    notify?.(next);
  };
  return [value, set] as const;
}

const useDeckState = (props: CodeSnippetDeckProps) => {
  const parameters = props.parameters ?? EMPTY_PARAMETERS;
  const defaults = useMemo(() => buildParameterDefaults(parameters), [parameters]);
  const [language, selectLanguage] = useControllable(
    props.language,
    () => props.defaultLanguage ?? props.snippets[0]?.language ?? "",
    props.onLanguageChange,
  );
  const [values, setValues] = useControllable(
    props.values,
    () => ({ ...defaults, ...props.defaultValues }),
    props.onValuesChange,
  );
  const [wrapLines, setWrapLines] = useControllable(
    props.wrapLines,
    () => props.defaultWrapLines ?? false,
    props.onWrapLinesChange,
  );
  const [focusedParam, setFocusedParam] = useState<string | null>(null);
  const active = props.snippets.find((item) => item.language === language) ?? props.snippets[0];
  const template = active?.code ?? "";

  return {
    parameters,
    language: active?.language ?? language,
    active,
    template,
    code: active ? fillTemplate(template, values) : "",
    values,
    focusedParam,
    wrapLines,
    dirty: isParameterModified(parameters, values),
    selectLanguage,
    updateParam: (name: string, value: string) => setValues({ ...values, [name]: value }),
    setFocusedParam,
    toggleWrap: () => setWrapLines(!wrapLines),
    resetParams: () => setValues(defaults),
  };
};

type DeckState = ReturnType<typeof useDeckState>;

const DeckTabs = ({
  props,
  variant,
  state,
  labels,
}: {
  props: CodeSnippetDeckProps;
  variant: CodeSnippetDeckVariant;
  state: DeckState;
  labels: CodeSnippetDeckLabels;
}) => (
  <Tabs.Root value={state.language} onValueChange={(next) => state.selectLanguage(String(next))}>
    <DeckHeader
      variant={variant}
      snippets={props.snippets}
      code={state.code}
      showWindowBar={props.showWindowBar ?? variant !== "minimal"}
      badge={props.badge}
      title={state.active?.filename ?? props.title}
      allowWrapToggle={Boolean(props.allowWrapToggle)}
      wrapLines={state.wrapLines}
      labels={labels}
      onToggleWrap={state.toggleWrap}
      onCopied={() => props.onCopy?.(state.code, state.language)}
    />
    <Tabs.Panel value={state.language} className={deckStageVariants({ variant })}>
      <CodeStage
        variant={variant}
        template={state.template}
        code={state.code}
        values={state.values}
        showLineNumbers={Boolean(props.showLineNumbers)}
        highlightParameters={props.highlightParameters ?? true}
        wrapLines={state.wrapLines}
        focusedParam={state.focusedParam}
        label={labels.code}
      />
    </Tabs.Panel>
  </Tabs.Root>
);

const nativeDivProps = (props: CodeSnippetDeckProps) => {
  const {
    snippets: _snippets,
    parameters: _parameters,
    variant: _variant,
    title: _title,
    badge: _badge,
    showWindowBar: _showWindowBar,
    showLineNumbers: _showLineNumbers,
    highlightParameters: _highlightParameters,
    wrapLines: _wrapLines,
    defaultWrapLines: _defaultWrapLines,
    onWrapLinesChange: _onWrapLinesChange,
    allowWrapToggle: _allowWrapToggle,
    language: _language,
    defaultLanguage: _defaultLanguage,
    onLanguageChange: _onLanguageChange,
    values: _values,
    defaultValues: _defaultValues,
    onValuesChange: _onValuesChange,
    onCopy: _onCopy,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
};

export const CodeSnippetDeck = (props: CodeSnippetDeckProps) => {
  const variant: CodeSnippetDeckVariant = props.variant ?? "default";
  const labels = useMemo(
    () => ({ ...DEFAULT_CODE_SNIPPET_DECK_LABELS, ...props.labels }),
    [props.labels],
  );
  const state = useDeckState(props);

  return (
    <div
      {...nativeDivProps(props)}
      data-slot="code-snippet-deck"
      data-variant={variant}
      className={cn(deckOuterVariants({ variant }), props.className)}
    >
      <div className={deckInnerVariants({ variant })}>
        <DeckTabs props={props} variant={variant} state={state} labels={labels} />
        {state.parameters.length > 0 && (
          <ParameterPanel
            variant={variant}
            parameters={state.parameters}
            values={state.values}
            dirty={state.dirty}
            labels={labels}
            onChange={state.updateParam}
            onFocusParam={state.setFocusedParam}
            onReset={state.resetParams}
          />
        )}
      </div>
    </div>
  );
};
