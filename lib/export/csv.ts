export function exportToCSV(filename: string, rows: Record<string, unknown>[]): void {
  if (rows.length === 0) {
    console.warn('No data to export');
    return;
  }
  const headers = Object.keys(rows[0]!);
  const escapeCSV = (val: unknown): string => {
    if (val === null || val === undefined) return '';
    const s = String(val);
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const lines = [
    headers.map(escapeCSV).join(','),
    ...rows.map((row) => headers.map((h) => escapeCSV(row[h])).join(',')),
  ];
  const csvContent = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
