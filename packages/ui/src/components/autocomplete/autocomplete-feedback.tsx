/** Autocomplete 的辅助反馈：错误优先，其次显示提示文本。 */
export const AutocompleteFeedback = ({
  id,
  hint,
  error,
}: {
  id?: string;
  hint?: string;
  error?: string;
}) => {
  if (error) {
    return (
      <p id={id} role="alert" className="m-0 text-xs text-destructive">
        {error}
      </p>
    );
  }
  if (hint) {
    return (
      <p id={id} className="m-0 text-xs text-muted-foreground">
        {hint}
      </p>
    );
  }
  return null;
};
