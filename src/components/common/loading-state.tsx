import { cn } from "@/lib/utils/cn";

export type LoadingStateProps = {
  label?: string;
  className?: string;
};

/** Shown while a page or section is fetching data. */
export function LoadingState({
  label = "Loading...",
  className,
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center gap-3 py-16 text-muted-foreground",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="size-6 animate-spin rounded-full border-2 border-muted border-t-primary"
      />
      <span className="text-sm">{label}</span>
    </div>
  );
}
