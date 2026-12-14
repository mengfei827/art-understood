import type { ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

export type ErrorStateProps = {
  title?: string;
  message: string;
  action?: ReactNode;
  className?: string;
};

/**
 * Shown when a query or action fails. `message` is the text from the service
 * result, so it is already user-facing.
 */
export function ErrorState({
  title = "Something went wrong",
  message,
  action,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-6 py-12 text-center",
        className,
      )}
    >
      <h2 className="font-serif text-lg font-semibold text-red-900">{title}</h2>
      <p className="max-w-md text-sm text-red-800">{message}</p>
      {action}
    </div>
  );
}
