import { jsPDF } from "jspdf";

// QR-only print sheet: US Letter at 300dpi, twelve codes per page in a 3 × 4
// grid with a cut guide around each cell. Every code is the card's own tap URL
// (900px PNG, so ~560dpi inside a 1.6in square), and each cell is labelled with
// the card ID and the URL it opens.
const PAGE_W = 8.5;
const PAGE_H = 11;
const MARGIN = 0.5;
const COLS = 3;
const ROWS = 4;

export function buildQrSheetPdf(rows) {
  const doc = new jsPDF({ unit: "in", format: "letter", orientation: "portrait", compress: true });

  const cellW = (PAGE_W - MARGIN * 2) / COLS;
  const cellH = (PAGE_H - MARGIN * 2) / ROWS;
  const qrSize = Math.min(cellW, cellH) - 0.75;
  const perPage = COLS * ROWS;

  rows.forEach((row, index) => {
    const slot = index % perPage;
    if (index > 0 && slot === 0) doc.addPage("letter", "portrait");

    const x = MARGIN + (slot % COLS) * cellW;
    const y = MARGIN + Math.floor(slot / COLS) * cellH;

    doc.setDrawColor(205);
    doc.setLineWidth(0.005);
    doc.rect(x + 0.04, y + 0.04, cellW - 0.08, cellH - 0.08);

    const qrX = x + (cellW - qrSize) / 2;
    const qrY = y + 0.2;
    if (row.qr_png) doc.addImage(row.qr_png, "PNG", qrX, qrY, qrSize, qrSize, undefined, "FAST");

    doc.setTextColor(20);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.text(String(row.card_code), x + cellW / 2, qrY + qrSize + 0.24, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(5);
    doc.setTextColor(110);
    doc.text(String(row.tap_url || "").replace(/^https?:\/\//, ""), x + cellW / 2, qrY + qrSize + 0.36, { align: "center" });
  });

  return doc;
}