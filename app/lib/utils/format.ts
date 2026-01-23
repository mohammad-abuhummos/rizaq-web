export function formatCurrency(value: number | null | undefined): string {
  if (value === null || value === undefined) {
    return 'غير محدد';
  }
  try {
    return `${Number(value).toLocaleString('ar-SY')} ل.س`;
  } catch {
    return `${value} ل.س`;
  }
}
