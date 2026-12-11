import ExcelJS from 'exceljs';

export async function exportToXLSX(
  filename: string,
  sheets: Record<string, { headers: string[]; rows: unknown[][] }>
): Promise<void> {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'HisobPro';
  wb.created = new Date();

  for (const [sheetName, data] of Object.entries(sheets)) {
    const ws = wb.addWorksheet(sheetName);
    ws.addRow(data.headers);
    ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    ws.getRow(1).fill = {
      type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF059669' },
    };
    ws.getRow(1).alignment = { vertical: 'middle' };
    ws.views = [{ state: 'frozen', ySplit: 1 }];

    for (const row of data.rows) ws.addRow(row);
    ws.columns.forEach((col) => { col.width = 18; });
  }

  const buf = await wb.xlsx.writeBuffer();
  const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
