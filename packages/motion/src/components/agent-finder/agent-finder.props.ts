import type { FinderInputs } from "./agent-finder.state.js";
import type {
  AgentFinderBaseProps,
  AgentFinderData,
  AgentFinderProps,
} from "./agent-finder.types.js";

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
export function nativeDivProps<TSource>(props: AgentFinderProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    subtitle: _subtitle,
    view: _view,
    defaultView: _defaultView,
    onViewChange: _onViewChange,
    query: _query,
    defaultQuery: _defaultQuery,
    onQueryChange: _onQueryChange,
    formatValue: _formatValue,
    labels: _labels,
    onSelect: _onSelect,
    onOpen: _onOpen,
    onOpenFile: _onOpenFile,
    onAction: _onAction,
    onArrange: _onArrange,
    className: _className,
    ...rest
  } = props;
  return rest;
}

export const pickInputs = (agents: AgentFinderData, props: AgentFinderBaseProps): FinderInputs => ({
  agents,
  subtitle: props.subtitle,
  onSelect: props.onSelect,
  onOpen: props.onOpen,
  onOpenFile: props.onOpenFile,
  onAction: props.onAction,
  onArrange: props.onArrange,
});
