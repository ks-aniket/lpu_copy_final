import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatCellValue } from './analytics';

function buildTableColumns(fields) {
  return fields.map((field) => ({ header: field.label, dataKey: field.name }));
}

function buildTableRows(records, fields) {
  return records.map((record) =>
    fields.reduce((row, field) => {
      row[field.name] = formatCellValue(record[field.name]);
      return row;
    }, {}),
  );
}

export async function exportDashboardPdf({
  title,
  chartElement,
  summaryData,
  records,
  fields,
  filename,
}) {
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const margin = 28;

  pdf.setFontSize(18);
  pdf.text(title, margin, 34);
  pdf.setFontSize(10);
  pdf.setTextColor(100);
  pdf.text('Generated from HR Analytics Dashboard', margin, 50);

  let cursorY = 68;

  if (chartElement) {
    const canvas = await html2canvas(chartElement, {
      scale: 2,
      backgroundColor: '#0f172a',
      useCORS: true,
    });
    const image = canvas.toDataURL('image/png');
    const chartWidth = pageWidth - margin * 2;
    const chartHeight = (canvas.height * chartWidth) / canvas.width;

    pdf.addImage(image, 'PNG', margin, 68, chartWidth, chartHeight);
    cursorY = 68 + chartHeight + 24;
  }

  if (summaryData.length > 0) {
    autoTable(pdf, {
      startY: cursorY,
      head: [['Category', 'Value']],
      body: summaryData.map((row) => [row.category, formatCellValue(row.value)]),
      theme: 'grid',
      styles: { fontSize: 9, cellPadding: 4 },
      headStyles: { fillColor: [15, 23, 42] },
    });

    cursorY = pdf.lastAutoTable.finalY + 24;
  }

  if (records.length > 0 && fields.length > 0) {
    autoTable(pdf, {
      startY: cursorY,
      columns: buildTableColumns(fields),
      body: buildTableRows(records, fields),
      theme: 'grid',
      styles: { fontSize: 7.5, cellPadding: 3 },
      headStyles: { fillColor: [22, 163, 74] },
      margin: { left: margin, right: margin },
      tableWidth: 'wrap',
    });
  }

  pdf.save(filename);
}