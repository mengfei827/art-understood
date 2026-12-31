import type { SupabaseClient } from "@supabase/supabase-js";
import { vi } from "vitest";

import type { Database } from "@/types/database.types";

export type FakeResponse = {
  data: unknown;
  error: { message: string } | null;
};

export type QueryCall = { method: string; args: unknown[] };

type FakeBuilder = {
  select: (...args: unknown[]) => FakeBuilder;
  eq: (...args: unknown[]) => FakeBuilder;
  order: (...args: unknown[]) => FakeBuilder;
  limit: (...args: unknown[]) => FakeBuilder;
  insert: (...args: unknown[]) => FakeBuilder;
  upsert: (...args: unknown[]) => FakeBuilder;
  delete: (...args: unknown[]) => FakeBuilder;
  abortSignal: (signal: AbortSignal) => FakeBuilder;
  single: () => Promise<FakeResponse>;
  maybeSingle: () => Promise<FakeResponse>;
  then: (
    onFulfilled?: (value: FakeResponse) => unknown,
    onRejected?: (reason: unknown) => unknown,
  ) => Promise<unknown>;
};

/**
 * Stand-in for a Supabase client. It records every builder call so tests can
 * assert on the query a service built, and resolves with a canned response.
 */
export function createFakeClient(response: FakeResponse) {
  const calls: QueryCall[] = [];

  const builder: FakeBuilder = {
    select(...args) {
      calls.push({ method: "select", args });
      return builder;
    },
    eq(...args) {
      calls.push({ method: "eq", args });
      return builder;
    },
    order(...args) {
      calls.push({ method: "order", args });
      return builder;
    },
    limit(...args) {
      calls.push({ method: "limit", args });
      return builder;
    },
    insert(...args) {
      calls.push({ method: "insert", args });
      return builder;
    },
    upsert(...args) {
      calls.push({ method: "upsert", args });
      return builder;
    },
    delete(...args) {
      calls.push({ method: "delete", args });
      return builder;
    },
    abortSignal(signal) {
      calls.push({ method: "abortSignal", args: [signal] });
      return builder;
    },
    single() {
      calls.push({ method: "single", args: [] });
      return Promise.resolve(response);
    },
    maybeSingle() {
      calls.push({ method: "maybeSingle", args: [] });
      return Promise.resolve(response);
    },
    then(onFulfilled, onRejected) {
      return Promise.resolve(response).then(onFulfilled, onRejected);
    },
  };

  const from = vi.fn((table: string) => {
    calls.push({ method: "from", args: [table] });
    return builder;
  });

  return {
    client: { from } as unknown as SupabaseClient<Database>,
    calls,
    from,
  };
}

/** The arguments recorded for a given builder method, in call order. */
export function callsTo(calls: QueryCall[], method: string): unknown[][] {
  return calls
    .filter((call) => call.method === method)
    .map((call) => call.args);
}
