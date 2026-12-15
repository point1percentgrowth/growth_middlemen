type DbRow = Record<string, any>;
type DbResult<T> = { data: T | null; error: { message: string; code?: string } | null; count?: number | null };

class PostgresQuery<T = DbRow[]> implements PromiseLike<DbResult<T>> {
  private request: Record<string, any>;
  private isSingle = false;
  constructor(table: string) {
    this.request = { table, action: 'select', filters: [] };
  }

  select(_columns = '*', options?: { count?: string; head?: boolean }) {
    if (options?.count) this.request.count = true;
    return this;
  }
  eq(column: string, value: unknown) { this.request.filters.push({ column, op: 'eq', value }); return this; }
  ilike(column: string, value: unknown) { this.request.filters.push({ column, op: 'ilike', value }); return this; }
  gte(column: string, value: unknown) { this.request.filters.push({ column, op: 'gte', value }); return this; }
  in(column: string, value: unknown[]) { this.request.filters.push({ column, op: 'in', value }); return this; }
  order(column: string, options?: { ascending?: boolean }) { this.request.order = { column, ascending: options?.ascending !== false }; return this; }
  limit(limit: number) { this.request.limit = limit; return this; }
  maybeSingle(): PostgresQuery<DbRow | null> { this.isSingle = true; this.request.single = true; return this as unknown as PostgresQuery<DbRow | null>; }
  single(): PostgresQuery<DbRow | null> { return this.maybeSingle(); }
  insert(values: Record<string, unknown> | Record<string, unknown>[]) { this.request.action = 'insert'; this.request.values = values; return this; }
  update(values: Record<string, unknown>) { this.request.action = 'update'; this.request.values = values; return this; }
  delete() { this.request.action = 'delete'; return this; }

  then<TResult1 = DbResult<T>, TResult2 = never>(
    onfulfilled?: ((value: DbResult<T>) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null
  ): PromiseLike<TResult1 | TResult2> {
    return this.execute().then(onfulfilled, onrejected);
  }

  private async execute(): Promise<DbResult<T>> {
    try {
      const response = await fetch('/api/db', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(this.request),
      });
      const result = await response.json();
      if (!response.ok) return { data: null, error: result.error || { message: 'Database request failed.' }, count: result.count };
      return { data: result.data as T, error: null, count: result.count };
    } catch {
      return { data: null, error: { message: 'Could not connect to the application server.' } };
    }
  }
}

export function createClient() {
  return { from: (table: string) => new PostgresQuery(table) };
}
