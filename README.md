# Form Refleksi Guru

Website Next.js untuk mengisi form refleksi guru Nakamura School dan mengunduh hasilnya sebagai PDF A4 satu lembar.

## Menjalankan

```bash
npm install
npm run dev
```

Buka http://localhost:3000.

## Deploy ke Netlify

1. Push folder ini ke repo GitHub.
2. Di Netlify: Add new site, Import an existing project, lalu pilih repo-nya.
3. Build command: `npm run build`. Tidak perlu environment variable.

## Mengubah isi

- `lib/form-config.ts`: judul, semester, dan pertanyaan (berlaku di website dan PDF)
- `lib/build-pdf.ts`: tata letak PDF
- `app/globals.css`: tampilan website

Jawaban tidak dikirim ke server. Draf hanya tersimpan di browser guru.
