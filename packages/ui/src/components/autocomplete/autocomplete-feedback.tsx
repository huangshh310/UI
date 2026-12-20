/** Autocomplete 的辅助反馈：错误优先，其次显示提示文本。 */
import type { ReactNode } from "react";

export const AutocompleteFeedback = ({
  id,
  hint,
  error,
}: {
  id?: string;
  hint?: ReactNode;
  error?: ReactNode;
}) => {
  if (error) {
    return (
      <p
        id={id}
        role="alert"
        data-slot="autocomplete-error"
        className="m-0 text-xs text-destructive"
      >
        {error}
      </p>
    );
  }
  if (hint) {
    return (
      <p id={id} data-slot="autocomplete-hint" className="m-0 text-xs text-muted-foreground">
        {hint}
      </p>
    );
  }
  return null;
};
