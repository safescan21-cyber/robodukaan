// Supabase (PostgREST) returns at most 1,000 rows per request, whatever .limit() asks for.
// fetchAll reads a query page by page until a short page comes back, so lists of products
// keep working past 1,000. `build` must return a fresh query each time (with its .order()).
type Page = PromiseLike<{ data: unknown; error: { message: string } | null }>;

export async function fetchAll<T>(
  build: (from: number, to: number) => Page,
  { pageSize = 1000, max = 50000 }: { pageSize?: number; max?: number } = {},
): Promise<{ data: T[]; error: { message: string } | null }> {
  const out: T[] = [];
  for (let from = 0; from < max; from += pageSize) {
    const { data, error } = await build(from, from + pageSize - 1);
    if (error) return { data: out, error };
    const rows = (Array.isArray(data) ? data : []) as T[];
    out.push(...rows);
    if (rows.length < pageSize) break;
  }
  return { data: out, error: null };
}
