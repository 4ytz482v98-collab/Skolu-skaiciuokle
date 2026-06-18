import jsPDF from 'jspdf';
import { trackerTotals, monthLabel } from './storage';
import { notoSansRegular, notoSansBold } from './fonts/notoSansBase64';

const FONT = 'NotoSans';

function registerFont(doc) {
  doc.addFileToVFS('NotoSans-Regular.ttf', notoSansRegular);
  doc.addFont('NotoSans-Regular.ttf', FONT, 'normal');
  doc.addFileToVFS('NotoSans-Bold.ttf', notoSansBold);
  doc.addFont('NotoSans-Bold.ttf', FONT, 'bold');
  doc.setFont(FONT, 'normal');
}

function fmt(n) {
  return n.toLocaleString('lt-LT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Builds a compact, table-based PDF report: summary numbers plus one row
// per month (expected / received / shortfall / note). No photos embedded —
// those stay in the app as backing evidence and can be shown separately
// if specifically requested. Keeping the report to numbers only keeps the
// file small and quick to read at a glance.
export async function generateTrackerReport(tracker) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  registerFont(doc);
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  function ensureSpace(needed) {
    if (y + needed > pageHeight - margin) {
      doc.addPage();
      y = margin;
      drawTableHeader();
    }
  }

  function heading(text, size = 16) {
    ensureSpace(size + 12);
    doc.setFont(FONT, 'bold');
    doc.setFontSize(size);
    doc.setTextColor(20, 20, 20);
    doc.text(text, margin, y);
    y += size + 8;
  }

  function line(label, value, opts = {}) {
    ensureSpace(16);
    doc.setFont(FONT, 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(80, 80, 80);
    doc.text(label, margin, y);
    doc.setFont(FONT, opts.bold ? 'bold' : 'normal');
    if (opts.color) {
      doc.setTextColor(...opts.color);
    } else {
      doc.setTextColor(20, 20, 20);
    }
    doc.text(value, margin + 170, y);
    y += 16;
  }

  function divider() {
    ensureSpace(10);
    doc.setDrawColor(220, 220, 220);
    doc.line(margin, y, pageWidth - margin, y);
    y += 14;
  }

  // Column layout for the monthly table.
  const col = {
    month: margin,
    expected: margin + 85,
    received: margin + 175,
    diff: margin + 260,
    note: margin + 335,
  };
  const noteColWidth = pageWidth - margin - col.note;

  function drawTableHeader() {
    doc.setFont(FONT, 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(120, 120, 120);
    doc.text('Mėnuo', col.month, y);
    doc.text('Turėjo būti', col.expected, y);
    doc.text('Gauta', col.received, y);
    doc.text('Skirtumas', col.diff, y);
    doc.text('Pastaba', col.note, y);
    y += 8;
    doc.setDrawColor(200, 200, 200);
    doc.line(margin, y, pageWidth - margin, y);
    y += 14;
  }

  function tableRow(entry) {
    const diff = entry.expectedAmount - entry.receivedAmount;
    const noteText = entry.note || '';
    doc.setFont(FONT, 'normal');
    doc.setFontSize(9);
    const noteLines = noteText ? doc.splitTextToSize(noteText, noteColWidth) : [];
    const rowHeight = Math.max(16, noteLines.length * 12 + 4);

    ensureSpace(rowHeight + 6);

    doc.setFont(FONT, 'normal');
    doc.setFontSize(10);
    doc.setTextColor(20, 20, 20);
    doc.text(monthLabel(entry.month), col.month, y);
    doc.text(`${fmt(entry.expectedAmount)} €`, col.expected, y);
    doc.text(`${fmt(entry.receivedAmount)} €`, col.received, y);

    if (diff > 0.5) {
      doc.setTextColor(180, 40, 30);
      doc.setFont(FONT, 'bold');
      doc.text(`-${fmt(diff)} €`, col.diff, y);
    } else {
      doc.setTextColor(30, 130, 70);
      doc.text('OK', col.diff, y);
    }

    if (noteLines.length > 0 && noteText) {
      doc.setFont(FONT, 'normal');
      doc.setFontSize(9);
      doc.setTextColor(110, 110, 110);
      doc.text(noteLines, col.note, y);
    }

    y += rowHeight;
    doc.setDrawColor(235, 235, 235);
    doc.line(margin, y - 4, pageWidth - margin, y - 4);
  }

  // Header
  heading('Mokėjimų ataskaita', 20);
  doc.setFont(FONT, 'normal');
  doc.setFontSize(10);
  doc.setTextColor(120, 120, 120);
  doc.text(`Sukurta: ${new Date().toLocaleDateString('lt-LT')}`, margin, y);
  y += 24;

  heading(tracker.name, 14);
  if (tracker.payerName) line('Mokėtojas:', tracker.payerName);
  if (tracker.dueDay) line('Sutarta mokėjimo diena:', `${tracker.dueDay} mėnesio diena`);
  if (tracker.note) line('Pastaba:', tracker.note);
  y += 6;

  const { totalExpected, totalReceived, shortfall } = trackerTotals(tracker);
  divider();
  heading('Bendra suvestinė', 13);
  line('Turėjo būti gauta iš viso:', `${fmt(totalExpected)} EUR`);
  line('Faktiškai gauta iš viso:', `${fmt(totalReceived)} EUR`);
  line(
    'Trūkstama suma:',
    `${fmt(Math.abs(shortfall))} EUR`,
    shortfall > 0.5 ? { bold: true, color: [180, 40, 30] } : { color: [30, 130, 70] }
  );
  y += 10;

  divider();
  heading('Mėnesių detalizacija', 13);
  y += 6;
  drawTableHeader();

  for (const entry of tracker.entries) {
    tableRow(entry);
  }

  y += 16;
  ensureSpace(40);
  doc.setFont(FONT, 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(150, 150, 150);
  const disclaimerLines = doc.splitTextToSize(
    'Šioje ataskaitoje nurodyti tik suvestiniai duomenys. Mokėjimų patvirtinimo nuotraukos saugomos atskirai programėlėje ir gali būti pateiktos atskirai pagal pareikalavimą.',
    contentWidth
  );
  doc.text(disclaimerLines, margin, y);

  // Footer page numbers
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFont(FONT, 'normal');
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(
      `${i} / ${pageCount}`,
      pageWidth - margin,
      pageHeight - 24,
      { align: 'right' }
    );
  }

  return doc;
}

