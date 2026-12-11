import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export function exportToPDF(
  filename: string,
  title: string,
  headers: string[],
  rows: (string | number)[][]
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  doc.setFontSize(16);
  doc.text(title, 14, 20);
  doc.setFontSize(9);
  doc.text(`HisobPro · ${new Date().toLocaleDateString()}`, 14, 27);

  autoTable(doc, {
    head: [headers],
    body: rows.map((r) => r.map(String)),
    startY: 32,
    styles: { fontSize: 8 },
    headStyles: { fillColor: [5, 150, 105] },
  });

  doc.save(filename);
}
