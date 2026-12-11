import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";

import {
  getArtworkById,
  getPublishedLessons,
  listArtworks,
} from "@/lib/supabase/queries";
import type { Database } from "@/types/database.types";

type QueryResponse = {
  data: unknown;
  error: { message: string } | null;
};

type FakeBuilder = {
  select: (columns: string) => FakeBuilder;
  eq: (...args: unknown[]) => FakeBuilder;
  order: (...args: unknown[]) => FakeBuilder;
  limit: (...args: unknown[]) => FakeBuilder;
  single: () => Promise<QueryResponse>;
  then: (
    onFulfilled?: (value: QueryResponse) => unknown,
    onRejected?: (reason: unknown) => unknown,
  ) => Promise<unknown>;
};

/**
 * Stand-in for a Supabase query builder. Only the behaviour the helpers rely on
 * is implemented, and every call is recorded so the tests can assert on the
 * query they build.
 */
function createFakeClient(response: QueryResponse) {
  const calls = {
    tables: [] as string[],
    select: [] as string[],
    eq: [] as unknown[][],
    order: [] as unknown[][],
    limit: [] as unknown[][],
    single: 0,
  };

  const builder: FakeBuilder = {
    select(columns) {
      calls.select.push(columns);
      return builder;
    },
    eq(...args) {
      calls.eq.push(args);
      return builder;
    },
    order(...args) {
      calls.order.push(args);
      return builder;
    },
    limit(...args) {
      calls.limit.push(args);
      return builder;
    },
    single() {
      calls.single += 1;
      return Promise.resolve(response);
    },
    then(onFulfilled, onRejected) {
      return Promise.resolve(response).then(onFulfilled, onRejected);
    },
  };

  const from = vi.fn((table: string) => {
    calls.tables.push(table);
    return builder;
  });

  return {
    client: { from } as unknown as SupabaseClient<Database>,
    calls,
  };
}

describe("listArtworks", () => {
  it("returns the rows from the database", async () => {
    const rows = [{ id: "artwork-1", title: "Mona Lisa" }];
    const { client } = createFakeClient({ data: rows, error: null });

    const result = await listArtworks(client);

    if (!result.ok) {
      throw new Error(result.error);
    }

    expect(result.data).toEqual(rows);
  });

  it("returns an empty list when the table has no rows", async () => {
    const { client } = createFakeClient({ data: null, error: null });

    const result = await listArtworks(client);

    if (!result.ok) {
      throw new Error(result.error);
    }

    expect(result.data).toEqual([]);
  });

  it("converts a query failure into an error result instead of throwing", async () => {
    const { client } = createFakeClient({
      data: null,
      error: { message: "relation does not exist" },
    });

    await expect(listArtworks(client)).resolves.toEqual({
      ok: false,
      error: "relation does not exist",
    });
  });

  it("orders by newest first and applies a limit", async () => {
    const { client, calls } = createFakeClient({ data: [], error: null });

    await listArtworks(client, { limit: 5 });

    expect(calls.tables).toEqual(["artworks"]);
    expect(calls.order).toEqual([["created_at", { ascending: false }]]);
    expect(calls.limit).toEqual([[5]]);
  });

  it("does not filter or limit by default", async () => {
    const { client, calls } = createFakeClient({ data: [], error: null });

    await listArtworks(client);

    expect(calls.eq).toEqual([]);
    expect(calls.limit).toEqual([]);
  });

  it("filters on the featured flag when asked", async () => {
    const { client, calls } = createFakeClient({ data: [], error: null });

    await listArtworks(client, { featuredOnly: true });

    expect(calls.eq).toEqual([["is_featured", true]]);
  });
});

describe("getArtworkById", () => {
  it("returns a single artwork", async () => {
    const artwork = { id: "artwork-1", title: "The Scream" };
    const { client, calls } = createFakeClient({ data: artwork, error: null });

    const result = await getArtworkById(client, "artwork-1");

    if (!result.ok) {
      throw new Error(result.error);
    }

    expect(result.data).toEqual(artwork);
    expect(calls.eq).toEqual([["id", "artwork-1"]]);
    expect(calls.single).toBe(1);
  });

  it("reports a missing artwork as an error result", async () => {
    const { client } = createFakeClient({
      data: null,
      error: {
        message: "JSON object requested, multiple (or no) rows returned",
      },
    });

    await expect(getArtworkById(client, "missing")).resolves.toEqual({
      ok: false,
      error: "JSON object requested, multiple (or no) rows returned",
    });
  });
});

describe("getPublishedLessons", () => {
  it("only asks the database for published lessons", async () => {
    const { client, calls } = createFakeClient({ data: [], error: null });

    const result = await getPublishedLessons(client);

    if (!result.ok) {
      throw new Error(result.error);
    }

    expect(calls.tables).toEqual(["lessons"]);
    expect(calls.eq).toEqual([["is_published", true]]);
    expect(result.data).toEqual([]);
  });

  it("converts a query failure into an error result", async () => {
    const { client } = createFakeClient({
      data: null,
      error: { message: "permission denied for table lessons" },
    });

    await expect(getPublishedLessons(client)).resolves.toEqual({
      ok: false,
      error: "permission denied for table lessons",
    });
  });
});
