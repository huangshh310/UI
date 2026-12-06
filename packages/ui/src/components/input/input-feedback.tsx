/**
 * InputFeedback：输入类控制件共用的辅助说明与错误反馈。
 */
export const InputFeedback = ({ description, error }: { description?: string; error?: string }) => {
  if (error) {
    return (
      <p role="alert" className="m-0 text-xs text-destructive">
        {error}
      </p>
    );
  }
  if (description) return <p className="m-0 text-xs text-muted-foreground">{description}</p>;
  return null;
};
