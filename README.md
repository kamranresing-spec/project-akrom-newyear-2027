# Our Story Under the Stars — New Year 2027

Pengalaman cerita interaktif lima scene untuk menyambut tahun baru. Website ini dibangun dengan React dan Vite sebagai static site; tidak memakai backend, database, foto, atau video. Semua isi cerita berada di `src/loveConfig.js`, dan musik ambient sintetis tetap opsional.

## Menjalankan lokal

```bash
npm install
npm run dev
```

Vite menampilkan alamat development yang dapat dibuka di browser.

## Build dan preview

```bash
npm run lint
npm run build
npm run preview
```

Build statis berada di `dist/`. Preview memakai port 4173 secara default kecuali port itu sedang digunakan.

## Isi cerita dan personalisasi

Ubah judul, salam, tiga kenangan, surat, pertanyaan, pilihan jawaban, dan penutup di `src/loveConfig.js`. Penanda `{name}` diganti dengan nama dari query string `?name=...`; nama dibersihkan, dibatasi 32 grapheme, dan dirender sebagai teks aman. Tanpa parameter nama, sapaan default adalah “Kamu”. Nilai URL tidak diubah selama cerita atau saat replay.

Tidak ada aset orang atau foto yang disertakan. Latar langit dibuat dengan CSS/SVG dan partikel; musik Web Audio hanya dimulai setelah pengunjung menekan kontrolnya.

## Vercel

Repository/project Vercel yang sudah ada tetap digunakan. `vercel.json` menetapkan framework Vite, perintah build `npm run build`, direktori hasil `dist`, dan rewrite SPA. Untuk mengirim perubahan lokal ini ke website publik, minta persetujuan terlebih dahulu; perubahan ini belum di-commit, di-push, atau di-deploy.
