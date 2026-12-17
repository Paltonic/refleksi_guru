import { HEADER, QUESTIONS, type Answers } from "./form-config";

// Ukuran A4 dalam pt, sama dengan template PDF aslinya.
const W = 595.276;
const H = 841.89;
const M = 45;
const R = W - M;
const CW = R - M;
const LEAD = 1.26;

/** Buat PDF satu lembar. Hasilnya null kalau jawaban tidak muat di satu lembar. */
export async function buildPdf(v: Answers): Promise<Blob | null> {
  const [{ jsPDF }, logo] = await Promise.all([
    import("jspdf"),
    fetch("/logo-nakamura.png").then((r) => {
      if (!r.ok) throw new Error("Logo gagal dimuat");
      return r.arrayBuffer();
    }),
  ]);

  const c = new jsPDF({ unit: "pt", format: "a4" });
  const font = (bold: boolean, size: number) => {
    c.setFont("helvetica", bold ? "bold" : "normal");
    c.setFontSize(size);
  };
  c.setProperties({ title: `${HEADER.title} - ${v.guru}`, author: v.guru });
  c.setTextColor("#000000");

  // Header
  c.addImage(new Uint8Array(logo), "PNG", M, 36, 75, 67);
  font(true, 15);
  [HEADER.title.toUpperCase(), HEADER.level, HEADER.period].forEach((t, i) =>
    c.text(t, W / 2, 53 + 20 * i, { align: "center" }),
  );
  c.setLineWidth(1.2);
  c.line(M, 113, R, 113);

  // Nama guru
  let y = 136;
  font(false, 11.5);
  c.text("Nama guru", M, y);
  c.text(":", M + 68, y);
  c.setLineWidth(0.6);
  c.setLineDashPattern([1, 2], 0);
  c.line(M + 76, y + 2, R, y + 2);
  c.setLineDashPattern([], 0);
  for (let s = 11.5; s > 7 && c.getTextWidth(v.guru) > R - M - 84; s -= 0.5) font(false, s);
  c.text(v.guru, M + 80, y);
  y += 26;

  const blocks = [
    { ...QUESTIONS.q1, answers: [v.tanggapan] },
    { ...QUESTIONS.q2, answers: [v.strength, v.improve] },
    { ...QUESTIONS.q3, answers: [v.upgrade] },
  ];
  font(false, 11);
  const prompts = blocks.map((b) => c.splitTextToSize(b.text, CW) as string[]);
  const total = H - y - 36 - (prompts.reduce((a, l) => a + 17 + 14 * l.length, 0) + 60);

  // Tinggi kotak sama rata; kalau penuh, kotak menyesuaikan isi lalu huruf mengecil.
  let size = 10.5;
  let heights: number[] = [];
  let lines: string[][][] = [];
  for (; ; size -= 0.5) {
    if (size < 8.5) return null;
    font(false, size);
    lines = blocks.map((b) => {
      const width = (b.answers.length > 1 ? CW / 2 : CW) - 16;
      return b.answers.map((t) =>
        t.split("\n").flatMap((p) => (p.trim() ? (c.splitTextToSize(p, width) as string[]) : [""])),
      );
    });
    const need = lines.map((b) => Math.max(...b.map((l) => l.length)) * size * LEAD + 14);
    if (need.every((n) => n <= total / 3)) {
      heights = need.map(() => total / 3);
      break;
    }
    const min = need.map((n) => Math.max(n, 60));
    const sum = min.reduce((a, b) => a + b, 0);
    if (sum <= total) {
      heights = min.map((n) => n + (total - sum) / 3);
      break;
    }
  }

  blocks.forEach((b, i) => {
    font(true, 12.5);
    c.text(b.title, M, y);
    y += 17;
    font(false, 11);
    prompts[i].forEach((t) => {
      c.text(t, M, y);
      y += 14;
    });
    y -= 6;
    c.setLineWidth(0.8);
    const two = b.answers.length > 1;
    const top = y;
    if (two) {
      c.setFillColor("#d9e2f3");
      c.rect(M, y, CW, 20, "FD");
      font(true, 11);
      c.text("Strength", M + CW / 4, y + 14, { align: "center" });
      c.text("Area for Improvement", M + (CW * 3) / 4, y + 14, { align: "center" });
      y += 20;
    }
    c.rect(M, y, CW, heights[i]);
    if (two) c.line(W / 2, top, W / 2, y + heights[i]);
    font(false, size);
    lines[i].forEach((ls, k) =>
      ls.forEach((t, j) => {
        if (t) c.text(t, (k ? W / 2 : M) + 8, y + 4 + size + j * size * LEAD);
      }),
    );
    y += heights[i] + 26;
  });

  return c.output("blob");
}
