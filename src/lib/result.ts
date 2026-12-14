/**
 * Result type shared by every service.
 *
 * Services return this instead of throwing so a page can render an error state
 * from a failed query, while genuine programming errors still surface.
 */
export type Result<T> = { ok: true; data: T } | { ok: false; error: string };

export function ok<T>(data: T): Result<T> {
  return { ok: true, data };
}

export function err<T = never>(error: string): Result<T> {
  return { ok: false, error };
}

/** Narrow a Result to its success value, or throw an Error. */
export function unwrap<T>(result: Result<T>): T {
  if (result.ok) {
    return result.data;
  }

  throw new Error(result.error);
}
