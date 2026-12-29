import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database.types";

export type ScriptedResponse = {
  data: unknown;
  error: { message: string } | null;
};

export type RecordedCall = {
  table: string;
  method: string;
  args: unknown[];
};

type Builder = {
  select: (...args: unknown[]) => Builder;
  eq: (...args: unknown[]) => Builder;
  limit: (...args: unknown[]) => Builder;
  update: (...args: unknown[]) => Builder;
  insert: (...args: unknown[]) => Builder;
  upsert: (...args: unknown[]) => Builder;
  delete: (...args: unknown[]) => Builder;
  maybeSingle: () => Promise<ScriptedResponse>;
  single: () => Promise<ScriptedResponse>;
  then: (
    onFulfilled?: (value: ScriptedResponse) => unknown,
    onRejected?: (reason: unknown) => unknown,
  ) => Promise<unknown>;
};

/**
 * Supabase stand-in whose responses are scripted per table, consumed in call
 * order. Every builder call is recorded, so a test can assert on both the
 * responses handed back and the writes that were attempted.
 */
export function createScriptedClient(
  script: Record<string, ScriptedResponse[]>,
) {
  const calls: RecordedCall[] = [];
  const queues: Record<string, ScriptedResponse[]> = Object.fromEntries(
    Object.entries(script).map(([table, responses]) => [table, [...responses]]),
  );

  const resolve = (table: string) => {
    const queue = queues[table];
    return Promise.resolve(queue?.shift() ?? { data: null, error: null });
  };

  const from = (table: string) => {
    calls.push({ table, method: "from", args: [table] });

    const builder: Builder = {
      select: (...args) => {
        calls.push({ table, method: "select", args });
        return builder;
      },
      eq: (...args) => {
        calls.push({ table, method: "eq", args });
        return builder;
      },
      limit: (...args) => {
        calls.push({ table, method: "limit", args });
        return builder;
      },
      update: (...args) => {
        calls.push({ table, method: "update", args });
        return builder;
      },
      insert: (...args) => {
        calls.push({ table, method: "insert", args });
        return builder;
      },
      upsert: (...args) => {
        calls.push({ table, method: "upsert", args });
        return builder;
      },
      delete: (...args) => {
        calls.push({ table, method: "delete", args });
        return builder;
      },
      maybeSingle: () => {
        calls.push({ table, method: "maybeSingle", args: [] });
        return resolve(table);
      },
      single: () => {
        calls.push({ table, method: "single", args: [] });
        return resolve(table);
      },
      then: (onFulfilled, onRejected) => {
        calls.push({ table, method: "await", args: [] });
        return resolve(table).then(onFulfilled, onRejected);
      },
    };

    return builder;
  };

  return {
    client: { from } as unknown as SupabaseClient<Database>,
    calls,
  };
}

/** Recorded calls for one table, optionally narrowed to a single method. */
export function callsOn(
  calls: RecordedCall[],
  table: string,
  method?: string,
): RecordedCall[] {
  return calls.filter(
    (call) =>
      call.table === table && (method === undefined || call.method === method),
  );
}
