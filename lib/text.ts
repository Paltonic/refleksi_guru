// Font standar PDF hanya mendukung karakter Windows-1252.
const EXTRA = "€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ";

/** Rapikan teks dan ganti simbol umum dengan padanan yang bisa dicetak. */
export function tidy(s: string): string {
  return s
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .replace(/\t/g, "    ")
    .replace(/[\u200b-\u200d\ufe0f]/g, "")
    .replace(/[\u2000-\u200a\u202f]/g, " ")
    .replace(/[\u2010\u2011\u2212]/g, "-")
    .replace(/→/g, "->")
    .replace(/≥/g, ">=")
    .replace(/≤/g, "<=")
    .replace(/[✓✔]/g, "v")
    .trim();
}

/** Karakter yang tidak bisa dicetak di PDF, misalnya emoji atau huruf Jepang. */
export function unsupported(s: string): string[] {
  return [...new Set([...s])].filter((c) => {
    const n = c.codePointAt(0)!;
    return !(n === 10 || (n >= 32 && n <= 126) || (n >= 160 && n <= 255) || EXTRA.includes(c));
  });
}
