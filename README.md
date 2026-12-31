# PROJECT AKROM — A New Chapter 2027

Website statik cinematic Tahun Baru yang dibuat dengan React dan Vite. Project ini terpisah dari project TOKO KITA dan tidak memiliki backend, database, akun, atau environment secret.

## Menjalankan di VS Code

1. Buka folder `project-akrom-newyear-2027` di VS Code.
2. Jalankan terminal.
3. Install dependency:

   ```bash
   npm install
   ```

4. Jalankan mode development:

   ```bash
   npm run dev
   ```

5. Buka alamat yang ditampilkan Vite, biasanya `http://localhost:5173`.

## Build dan preview

```bash
npm run build
npm run preview
```

Folder hasil build berada di `dist/`. Preview biasanya tersedia di `http://localhost:4173`.

## Upload ke GitHub repository baru

Buat repository kosong baru di GitHub, lalu dari terminal project:

```bash
git init
git add .
git commit -m "Create Project Akrom 2027"
git branch -M main
git remote add origin https://github.com/USERNAME/NAMA-REPOSITORY.git
git push -u origin main
```

Instruksi ini hanya untuk persiapan; jangan membuat atau mendorong repository sampai Anda memberikan izin untuk publikasi.

## Deploy static

### Vercel

1. Masuk ke Vercel dan pilih **Add New Project**.
2. Import repository GitHub.
3. Framework preset: **Vite**.
4. Build command: `npm run build`.
5. Output directory: `dist`.
6. Deploy.

### Netlify

1. Pilih **Add new site** → **Import an existing project**.
2. Build command: `npm run build`.
3. Publish directory: `dist`.

### Cloudflare Pages

1. Pilih **Create project** → **Connect to Git**.
2. Framework preset: **Vite**.
3. Build command: `npm run build`.
4. Build output directory: `dist`.

Setelah deployment berhasil, copy URL HTTPS yang diberikan platform dan verifikasi website dapat dibuka.

## Membagikan link

Gunakan tombol **SHARE THIS EXPERIENCE** di halaman penutup. Browser yang mendukung Web Share API akan membuka menu share. Jika tidak, link disalin ke clipboard atau ditampilkan agar dapat disalin manual.

## Link personal

Tambahkan nama pada URL:

```text
https://project-akrom-newyear-2027.vercel.app/?name=Tita
```

Nama dibatasi panjangnya, dirender sebagai teks React yang aman, dan tidak disimpan atau dikirim ke server.

## Mengubah kata-kata

Semua copy utama berada di `src/App.jsx`. Pesan pembuka, pesan tengah, kejutan, dan penutup dapat diubah langsung pada JSX tersebut. Pesan rahasia ada di `src/components/SecretMessage.jsx`.

## Mengubah warna

Palet utama dan nilai dasar berada di `src/index.css`. Layout dan warna tambahan berada di `src/App.css`.

## Uji ulang

Periksa pembuka, countdown, skip, fireworks, wish, penyimpanan dan hapus harapan, kartu kejutan, pesan rahasia, share, nama `?name=Riska`, dan responsive pada 320, 375, 390, 430, 768, 1024, 1280, serta 1440 px.

Uji juga mode `prefers-reduced-motion` dan tab Console Chrome DevTools untuk error.

## Social preview

File `public/social-preview.svg` sudah disiapkan sebagai preview sosial 1200×630. Untuk menghasilkan PNG, buka SVG di browser atau editor gambar, export sebagai `public/social-preview.png` berukuran 1200×630, lalu ubah metadata `og:image` dan `twitter:image` menjadi URL HTTPS deployment sebenarnya.

Jangan menulis URL deployment palsu. Setelah benar-benar deploy, ganti metadata dengan URL HTTPS final.

## Foto dan video pasangan

Letakkan foto yang Anda pilih sendiri di `public/images/pasangan.jpg`. Foto tidak dibuat atau dikirim ke layanan AI; website memuatnya langsung sebagai aset statis. Tanpa foto tersebut, website memakai latar placeholder abstrak tanpa wajah.

Pengaturan mudah ada di `src/loveConfig.js`: mode `photo`/`video`, lokasi posisi foto desktop dan mobile, skala zoom, opacity overlay, serta durasi Ken Burns. Mode video opsional memakai `public/videos/pasangan.mp4` dan akan kembali ke mode foto/placeholder bila video gagal dimuat.

Jika foto pasangan ingin tampil kepada publik, letakkan file pilihan Anda ke folder tersebut lalu build dan deploy ulang. Foto akan menjadi aset publik pada website.

Background bergerak dengan siklus Ken Burns 22 detik, parallax pointer, light leak, partikel canvas, serta hati kecil saat layar disentuh. Suasana cahaya mengikuti bagian surat yang masuk ke viewport. Reduced motion menghentikan gerakan partikel dan menonaktifkan Ken Burns.

Foto tidak ikut disertakan pada repository sampai Anda sendiri menambahkannya; setelah file foto dimasukkan, commit dan deploy ulang agar tersedia di URL publik.

## Musik

Musik ambient harmonis dibuat secara orisinal dengan Web Audio API, tanpa file atau layanan audio eksternal. Musik mati secara default; pengunjung dapat menekan tombol **MUSIC OFF** untuk menyalakannya atau **MUSIC ON** untuk mute. Efek countdown dan chime ikut memakai audio sintetis yang sama.
