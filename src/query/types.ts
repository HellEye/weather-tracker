import type { QueryOptions } from '@tanstack/react-query'

export type QueryOptionsResult<
  T extends
    | (() => QueryOptions<any, any, any, any>)
    | QueryOptions<any, any, any, any>,
> = T extends () => any
  ? ReturnType<T> extends QueryOptions<infer Data, any, any, any>
    ? Data
    : never
  : T extends QueryOptions<infer Data, any, any, any>
    ? Data
    : never
