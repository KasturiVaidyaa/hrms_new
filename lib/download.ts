/**
 * Client-side file helpers. There is no backend yet, so "downloads" generate
 * small real files in the browser. TODO: replace with API-generated files.
 */

function saveBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadText(filename: string, content: string, mime = "text/plain") {
  saveBlob(filename, new Blob([content], { type: `${mime};charset=utf-8` }));
}

function csvCell(value: string | number | null | undefined): string {
  const s = value === null || value === undefined ? "" : String(value);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(rows: (string | number | null | undefined)[][]): string {
  return rows.map((r) => r.map(csvCell).join(",")).join("\r\n");
}

export function downloadCsv(filename: string, rows: (string | number | null | undefined)[][]) {
  // BOM so Excel opens ₹ and other symbols correctly.
  downloadText(filename, "﻿" + toCsv(rows), "text/csv");
}

/** Build a minimal single-page PDF (Helvetica text only, no dependencies). */
export function buildSimplePdf(title: string, lines: string[]): Blob {
  const esc = (s: string) =>
    s.replace(/[^\x20-\x7E]/g, (c) => (c === "₹" ? "Rs." : "?")).replace(/([\\()])/g, "\\$1");
  const content: string[] = ["BT", "/F1 16 Tf", "50 790 Td", `(${esc(title)}) Tj`, "/F1 10 Tf", "0 -26 Td", "14 TL"];
  lines.slice(0, 48).forEach((l) => content.push(`(${esc(l)}) Tj T*`));
  content.push("ET");
  const stream = content.join("\n");

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  objects.forEach((obj, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${obj}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.forEach((o) => {
    pdf += `${String(o).padStart(10, "0")} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new Blob([pdf], { type: "application/pdf" });
}

export function downloadPdf(filename: string, title: string, lines: string[]) {
  saveBlob(filename, buildSimplePdf(title, lines));
}
