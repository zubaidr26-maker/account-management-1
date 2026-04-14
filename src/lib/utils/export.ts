import { utils, writeFile } from 'xlsx';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { formatCurrency, formatDate } from './helpers';

// Extend jsPDF with autotable types
declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

/**
 * Export data to Excel
 */
export function exportToExcel(data: any[], fileName: string, sheetName: string = 'Data') {
  const ws = utils.json_to_sheet(data);
  const wb = utils.book_new();
  utils.book_append_sheet(wb, ws, sheetName);
  writeFile(wb, `${fileName}.xlsx`);
}

/**
 * Export list of transactions to PDF
 */
export function exportTransactionsPDF(transactions: any[], title: string = 'Transactions Register') {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(18);
  doc.setTextColor(40);
  doc.text(title, 14, 22);
  
  doc.setFontSize(11);
  doc.setTextColor(100);
  doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);

  const tableData = transactions.map((t, index) => [
    index + 1,
    t.transaction_no,
    formatDate(t.transaction_date),
    t.vendors?.name || t.vendor?.name || 'N/A',
    t.purpose,
    t.payment_mode,
    formatCurrency(t.amount),
    formatCurrency(t.tax_amount || 0),
    formatCurrency(t.net_payment)
  ]);

  doc.autoTable({
    startY: 35,
    head: [['S.No', 'Ref No', 'Date', 'Vendor', 'Purpose', 'Mode', 'Gross', 'Tax', 'Net']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [41, 128, 185], textColor: 255 },
    styles: { fontSize: 8 },
    columnStyles: {
      6: { halign: 'right' },
      7: { halign: 'right' },
      8: { halign: 'right' },
    }
  });

  doc.save(`${title.toLowerCase().replace(/\s+/g, '_')}_${new Date().getTime()}.pdf`);
}
