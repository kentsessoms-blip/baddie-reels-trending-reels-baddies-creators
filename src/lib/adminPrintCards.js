import { jsPDF } from "jspdf";

// Print-ready CR80 output for admin card printing. The card geometry is the
// ISO/IEC 7810 ID-1 size at 300dpi (3.375in x 2.125in), text stays vector so it
// prints sharp, and the embedded QR is a 900px PNG (300dpi at 3in wide).
const CARD_W = 3.375;
const CARD_H = 2.125;
const INK = "#0b0b12";
const PINK = "#fa2d9b";
const ROSE = "#c990a6";
const IVORY = "#f7f5f3";

export function buildCardsPdf(rows) {
  const doc = new jsPDF({ unit: "in", format: [CARD_W, CARD_H], orientation: "landscape", compress: true });

  rows.forEach((row, index) => {
    if (index > 0) doc.addPage([CARD_W, CARD_H], "landscape");

    doc.setFillColor(INK);
    doc.rect(0, 0, CARD_W, CARD_H, "F");

    doc.setDrawColor(201, 144, 166);
    doc.setLineWidth(0.012);
    doc.rect(0.09, 0.09, CARD_W - 0.18, CARD_H - 0.18);

    doc.setTextColor(IVORY);
    doc.setFont("times", "bold");
    doc.setFontSize(15);
    doc.text("BaddieLink", 0.24, 0.46);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(5);
    doc.setTextColor(ROSE);
    doc.text("BADDIE  CARD", 0.25, 0.62);

    doc.setTextColor(IVORY);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text(String(row.member_name || "Member").slice(0, 30), 0.24, 1.06);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.setTextColor(ROSE);
    if (row.username) doc.text(`@${String(row.username).slice(0, 24)}`, 0.24, 1.24);

    doc.setFontSize(7);
    doc.setTextColor(PINK);
    doc.text(row.member_number ? `MEMBER ${row.member_number}` : "MEMBER NUMBER PENDING", 0.24, 1.46);

    doc.setTextColor("#969196");
    doc.setFontSize(5);
    doc.text(String(row.card_code), 0.24, 1.62);

    const qrSize = 1.1;
    const qrX = CARD_W - qrSize - 0.28;
    const qrY = (CARD_H - qrSize) / 2;
    doc.setFillColor(255, 255, 255);
    doc.rect(qrX - 0.06, qrY - 0.06, qrSize + 0.12, qrSize + 0.12, "F");
    if (row.qr_png) doc.addImage(row.qr_png, "PNG", qrX, qrY, qrSize, qrSize, undefined, "FAST");

    doc.setTextColor("#787478");
    doc.setFontSize(4.4);
    doc.text("TAP OR SCAN", qrX + qrSize / 2, qrY + qrSize + 0.16, { align: "center" });
  });

  return doc;
}

export function buildCardsCsv(rows) {
  const header = "card_code,member_number,member_name,username,tap_url,status";
  const lines = rows.map((r) => [r.card_code, r.member_number, r.member_name, r.username, r.tap_url, r.status]
    .map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","));
  return [header, ...lines].join("\n");
}

export function downloadBlob(content, filename, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}