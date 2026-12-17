// Semua teks form ada di sini. Ganti semester atau pertanyaan cukup di file ini.
export const HEADER = {
  title: "Form Refleksi Guru",
  level: "Primary, Junior and Senior High School",
  period: "Semester 1, Academic Year 2026/2027",
};

export const QUESTIONS = {
  q1: {
    title: "1. Tanggapan terhadap respons murid",
    text: "Apakah respons murid sesuai dengan diri Anda? Beri komentar dan alasannya.",
  },
  q2: {
    title: "2. Highlight yang sesuai dengan diri Anda",
    text: "Apa strength dan area for improvement yang memang sesuai dengan diri Anda?",
  },
  q3: {
    title: "3. Rencana upgrade",
    text: "Lihat area dengan nilai paling rendah di hasil feedback Anda (Professional, Pedagogical, atau Social). Apa bentuk upgrade Anda di area itu semester berikutnya?",
  },
};

export const FIELDS = ["guru", "tanggapan", "strength", "improve", "upgrade"] as const;
export type Field = (typeof FIELDS)[number];
export type Answers = Record<Field, string>;

export const EMPTY: Answers = { guru: "", tanggapan: "", strength: "", improve: "", upgrade: "" };

export const LABELS: Record<Field, string> = {
  guru: "Nama guru",
  tanggapan: "Pertanyaan 1",
  strength: "Strength",
  improve: "Area for Improvement",
  upgrade: "Pertanyaan 3",
};

// Nomor WhatsApp penerima PDF. `link` memakai format internasional tanpa 0 atau +.
export const WHATSAPP = { display: "0895-6111-79149", link: "62895611179149" };

export function whatsappUrl(guru = ""): string {
  const name = guru.trim().replace(/\s+/g, " ");
  const text = `Halo, saya ${name ? `${name}, ` : ""}mau mengirim PDF Form Refleksi Guru.`;
  return `https://wa.me/${WHATSAPP.link}?text=${encodeURIComponent(text)}`;
}
