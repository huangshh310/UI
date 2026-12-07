/**
 * InputFeedback：输入类控制件共用的辅助说明与错误反馈。
 */
export const InputFeedback = ({
  id,
  description,
  error,
}: {
  id?: string;
  description?: string;
  error?: string;
}) => {
  if (error) {
    return (
      <p id={id} role="alert" className="m-0 text-xs text-destructive">
        {error}
      </p>
    );
  }
  if (description) {
    return (
      <p id={id} className="m-0 text-xs text-muted-foreground">
        {description}
      </p>
    );
  }
  return null;
};
