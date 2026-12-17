import { WHATSAPP, whatsappUrl } from "@/lib/form-config";

export default function Instructions() {
  return (
    <aside className="guide" aria-labelledby="guide-title">
      <h2 id="guide-title">Cara mengisi</h2>
      <ol>
        <li>Isi semua bagian form di bawah ini.</li>
        <li>
          Tekan <b>Unduh PDF</b>. File PDF akan tersimpan di HP atau laptop Anda.
        </li>
        <li>
          Kirim file PDF itu ke WhatsApp Erick Sensei{" "}
          <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer">
            {WHATSAPP.display}
          </a>
          .
        </li>
      </ol>
      <p className="note">
        <b>Penting: pakai HP atau laptop dan browser yang sama sampai selesai.</b> Jawaban Anda hanya tersimpan di
        perangkat dan browser yang Anda pakai sekarang. Contohnya, kalau mulai mengisi di Chrome di HP, lanjutkan juga di
        Chrome di HP itu. Kalau dibuka di laptop atau browser lain, form akan kosong lagi. Jangan pakai mode penyamaran
        (incognito), karena jawaban hilang saat ditutup.
      </p>
    </aside>
  );
}
