import { Array, pipe } from "effect";

export const revealed = <Row>(
  rows: readonly Row[],
  count: number,
): Readonly<{ shown: readonly Row[]; hasMore: boolean }> => ({
  shown: pipe(rows, Array.take(count)),
  hasMore: count < rows.length,
});
