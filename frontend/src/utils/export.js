import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

// Export to Excel
export const exportToExcel = (transactions, userName) => {
  const formattedData = transactions.map((t) => ({
    Date: new Date(t.date).toLocaleDateString(),
    Type: t.type.toUpperCase(),
    Category: t.category,
    Amount: `$${t.amount.toFixed(2)}`,
    Notes: t.notes || '',
  }));

  const worksheet = XLSX.utils.json_to_sheet(formattedData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Transactions');

  // Auto fit columns
  const maxProps = [{ wch: 15 }, { wch: 10 }, { wch: 15 }, { wch: 12 }, { wch: 30 }];
  worksheet['!cols'] = maxProps;

  XLSX.writeFile(workbook, `${userName.replace(/\s+/g, '_')}_expenses.xlsx`);
};

// Export to PDF
export const exportToPDF = (transactions, userName, summary) => {
  const doc = new jsPDF();
  
  // PDF Header setup
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(16, 185, 129); // emerald-500
  doc.text('Smart Expense Tracker Report', 14, 20);
  
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139); // slate-500
  doc.text(`Generated for: ${userName}`, 14, 27);
  doc.text(`Date: ${new Date().toLocaleDateString()}`, 14, 32);

  // Summary box
  if (summary) {
    doc.setFillColor(248, 250, 252); // slate-50
    doc.rect(14, 38, 182, 22, 'F');
    doc.setDrawColor(226, 232, 240); // slate-200
    doc.rect(14, 38, 182, 22, 'S');

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105); // slate-600
    doc.text('Total Income', 20, 44);
    doc.text('Total Expenses', 70, 44);
    doc.text('Remaining Balance', 120, 44);

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(12);
    doc.setTextColor(16, 185, 129); // emerald-500
    doc.text(`$${summary.totalIncome.toFixed(2)}`, 20, 52);
    doc.setTextColor(239, 68, 68); // red-500
    doc.text(`$${summary.totalExpenses.toFixed(2)}`, 70, 52);
    doc.setTextColor(summary.balance >= 0 ? 16 : 239, summary.balance >= 0 ? 185 : 68, summary.balance >= 0 ? 129 : 68);
    doc.text(`$${summary.balance.toFixed(2)}`, 120, 52);
  }

  const tableColumn = ['Date', 'Type', 'Category', 'Amount', 'Notes'];
  const tableRows = [];

  transactions.forEach((t) => {
    const txData = [
      new Date(t.date).toLocaleDateString(),
      t.type.toUpperCase(),
      t.category,
      `$${t.amount.toFixed(2)}`,
      t.notes || '',
    ];
    tableRows.push(txData);
  });

  doc.autoTable({
    startY: summary ? 68 : 38,
    head: [tableColumn],
    body: tableRows,
    theme: 'striped',
    headStyles: { fillColor: [16, 185, 129] }, // emerald-500
    styles: { fontSize: 9 },
    columnStyles: {
      0: { cellWidth: 25 },
      1: { cellWidth: 20 },
      2: { cellWidth: 30 },
      3: { cellWidth: 25 },
      4: { cellWidth: 'auto' },
    },
  });

  doc.save(`${userName.replace(/\s+/g, '_')}_expense_report.pdf`);
};
