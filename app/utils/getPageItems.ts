const MAX_PAGES_WITHOUT_GAPS = 7

export function getPageItems(current: number, count: number): (number | null)[] {
  if (count <= MAX_PAGES_WITHOUT_GAPS) return range(1, count)
  const start = Math.max(2, Math.min(current - 1, count - 4))
  const end = Math.min(count - 1, Math.max(current + 1, 5))
  return [
    1,
    ...(start > 2 ? [null] : []),
    ...range(start, end),
    ...(end < count - 1 ? [null] : []),
    count
  ]
}

function range(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, index) => from + index)
}
