export function toIsoDateOnly(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  const idx = value.indexOf('T');
  return idx >= 0 ? value.slice(0, idx) : value;
}
