import { utils, writeFile } from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatCurrency, formatDate } from './helpers';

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
 * Export list of transactions to PDF (Professional Invoice Format)
 */
export function exportTransactionsPDF(
  transactions: any[], 
  title: string = 'Invoice',
  orgSettings?: { name: string; address?: string; phone?: string; email?: string }
) {
  const doc = new jsPDF();
  const isSingle = transactions.length === 1;
  const orgName = orgSettings?.name || 'ACCOUNTS MANAGEMENT SYSTEM';
  
  if (!isSingle) {
    // Bulk Export - Keep a cleaner version of the previous list
    doc.setFontSize(20);
    doc.setTextColor(40);
    doc.setFont('helvetica', 'bold');
    doc.text(title.toUpperCase(), 14, 20);
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100);
    doc.text(`Organization: ${orgName}`, 14, 28);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 33);
    
    doc.line(14, 38, 196, 38);

    const tableData = transactions.map((t, index) => [
      index + 1,
      t.transaction_no,
      formatDate(t.transaction_date),
      t.vendors?.name || t.vendor?.name || 'N/A',
      t.purpose,
      formatCurrency(t.amount),
      formatCurrency((t.amount * (t.income_tax || 0) / 100) + (t.amount * (t.sales_tax || 0) / 100) + (t.amount * (t.withholding_tax_rate || 0) / 100)),
      formatCurrency(t.net_payment)
    ]);

    autoTable(doc, {
      startY: 45,
      head: [['S.No', 'Ref No', 'Date', 'Vendor', 'Purpose', 'Gross', 'Total Tax', 'Net Paid']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [30, 41, 59], textColor: 255, fontStyle: 'bold' },
      styles: { fontSize: 8, cellPadding: 3 },
      columnStyles: { 5: { halign: 'right' }, 6: { halign: 'right' }, 7: { halign: 'right' } }
    });

    doc.save(`${title.toLowerCase().replace(/\s+/g, '_')}_${new Date().getTime()}.pdf`);
    return;
  }

  // --- SINGLE INVOICE DESIGN ---
  const t = transactions[0];
  const blueTheme = [30, 58, 138]; // Navy Blue
  const lightGray = [241, 245, 249];

  // 1. Header & Logo area
  doc.setFillColor(...blueTheme);
  doc.rect(0, 0, 210, 40, 'F');
  
  doc.setTextColor(255);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text(orgName.toUpperCase(), 14, 25);
  
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text([
    orgSettings?.address || '',
    [orgSettings?.phone, orgSettings?.email].filter(Boolean).join(' | ')
  ], 14, 32);

  doc.setFontSize(28);
  doc.text('INVOICE', 196, 25, { align: 'right' });

  // 2. Bill To & Invoice Info
  let currentY = 55;
  
  // Bill To (Vendor)
  doc.setTextColor(100);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('BILL TO (VENDOR)', 14, currentY);
  
  doc.setTextColor(40);
  doc.setFontSize(12);
  doc.text(t.vendors?.name || t.vendor?.name || 'N/A', 14, currentY + 7);
  
  doc.setTextColor(100);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Vendor Account Details', 14, currentY + 13);
  doc.text(`Payment Mode: ${t.payment_mode?.toUpperCase()}`, 14, currentY + 18);
  if (t.cheque_no) doc.text(`Cheque No: ${t.cheque_no}`, 14, currentY + 23);

  // Invoice Details Box
  const infoX = 140;
  doc.setTextColor(100);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('INVOICE DETAILS', infoX, currentY);
  
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  const details = [
    ['Invoice No:', t.transaction_no],
    ['Date:', formatDate(t.transaction_date)],
    ['Status:', t.status?.toUpperCase()],
    ['Reference:', t.reference_no || 'N/A']
  ];
  
  details.forEach((item, i) => {
    doc.setTextColor(100);
    doc.text(item[0], infoX, currentY + 7 + (i * 6));
    doc.setTextColor(40);
    doc.setFont('helvetica', 'bold');
    doc.text(item[1], infoX + 25, currentY + 7 + (i * 6));
    doc.setFont('helvetica', 'normal');
  });

  // 3. Main Table
  currentY += 40;
  autoTable(doc, {
    startY: currentY,
    head: [['DESCRIPTION / PURPOSE', 'CATEGORY', 'PAYMENT MODE', 'AMOUNT']],
    body: [[
      t.purpose || 'Service Payment',
      t.tax_category?.name || 'General',
      t.payment_mode?.toUpperCase(),
      formatCurrency(t.amount)
    ]],
    theme: 'striped',
    headStyles: { fillColor: blueTheme, textColor: 255, fontStyle: 'bold', fontSize: 10 },
    bodyStyles: { fontSize: 10, cellPadding: 8 },
    columnStyles: {
      0: { cellWidth: 80 },
      3: { halign: 'right', fontStyle: 'bold' }
    }
  });

  // 4. Totals & Tax Summary
  let finalY = (doc as any).lastAutoTable.finalY + 10;
  const summaryX = 130;
  const col2X = 196; // Aligns with table right edge
  const boxLeft = summaryX - 5;
  const boxWidth = col2X - boxLeft;
  
  const incomeTax = (t.amount * (t.income_tax || 0) / 100);
  const salesTax = (t.amount * (t.sales_tax || 0) / 100);
  const whtTax = (t.amount * (t.withholding_tax_rate || 0) / 100);

  // Background for summary area (Upper Box)
  doc.setFillColor(248, 250, 252);
  doc.rect(boxLeft, finalY - 5, boxWidth, 35, 'F');

  const summary = [
    { label: 'Subtotal (Gross)', value: formatCurrency(t.amount), color: [71, 85, 105], bold: false },
    { label: 'Income Tax', value: `-${formatCurrency(incomeTax)}`, color: [220, 38, 38], bold: false },
    { label: 'Sales Tax', value: `-${formatCurrency(salesTax)}`, color: [220, 38, 38], bold: false },
    { label: 'WHT Deduction', value: `-${formatCurrency(whtTax)}`, color: [220, 38, 38], bold: false },
  ];

  summary.forEach((item, i) => {
    const y = finalY + 5 + (i * 7);
    doc.setFontSize(9);
    doc.setTextColor(...item.color as [number, number, number]);
    doc.setFont('helvetica', item.bold ? 'bold' : 'normal');
    doc.text(item.label, summaryX, y);
    doc.text(item.value, col2X - 2, y, { align: 'right' });
  });

  // Grand Total Bar (Lower Box - Stitched to Upper Box)
  finalY += 30;
  doc.setFillColor(...blueTheme);
  doc.rect(boxLeft, finalY, boxWidth, 14, 'F');
  
  doc.setTextColor(255);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('TOTAL PAYABLE', summaryX, finalY + 9);
  doc.setFontSize(13);
  doc.text(formatCurrency(t.net_payment), col2X - 2, finalY + 9, { align: 'right' });

  // 5. Footer & Terms
  const footerY = 270;
  doc.setDrawColor(...lightGray);
  doc.line(14, footerY - 10, 196, footerY - 10);
  
  doc.setTextColor(100);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text('Thank you for your business. Please contact us for any discrepancies within 7 days.', 14, footerY);
  doc.text(`Generated on ${new Date().toLocaleString()}`, 196, footerY, { align: 'right' });

  doc.save(`${title.toLowerCase().replace(/\s+/g, '_')}_${new Date().getTime()}.pdf`);
}
