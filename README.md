# Dompet Keluarga — Buku Kas Rumah Tangga

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/fuziolee/best-household-budget-site-20261126/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/fuziolee/best-household-budget-site-20261126/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

**Dompet Keluarga** adalah site budget rumah tangga statis untuk keluarga Indonesia — tanpa
server, tanpa network request, tanpa library eksternal. Buka `app/index.html` di browser desktop
atau HP, atau jalankan `node serve.ts` lalu buka http://localhost:8080.

## Yang bisa dilakukan

- **Beranda** — ringkasan bulan ini (pemasukan, pengeluaran tercatat, sisa, dana darurat),
  diagram donat alokasi pengeluaran, grafik batang tren 6 bulan, dan tabel anggaran vs realisasi.
- **Kalkulator Budget** — ubah pemasukan dan anggaran tiap kategori, tekan Hitung: total,
  sisa, dan perbandingan dengan patokan 50/30/20. Angka contoh: keluarga 4 orang,
  pemasukan Rp 8.500.000/bulan.
- **Pengeluaran** — tambah, ubah, dan hapus catatan pengeluaran; total per kategori
  diperbarui otomatis. Data tersimpan di `localStorage` browser Anda.
- **Tabungan** — target dana darurat (Rp 25.000.000), DP motor, liburan keluarga, dan biaya
  sekolah; tambah dana per target dan buat target baru, lengkap dengan estimasi bulan tersisa.
- **Tips Hemat** — 8 tips per kategori dengan perkiraan penghematan, bisa disaring per kategori.

## Struktur

- `app/` — site statis (tanpa build step): `index.html`, `style.css`, `main.js` (router hash
  + interaksi), `views.js` (tampilan tiap halaman), `data.js` (data contoh + state
  localStorage), `charts.js` (donat + grafik batang digambar sendiri di canvas).
- `main.ts` — entrypoint Node 22: menyalin `app/` + `screenshots/` ke `/output` dan menulis
  `dossier.json` dengan `vendor/makefun-frontend.ts`.
- `screenshots/` — 4 tangkapan asli dari site yang berjalan (3 desktop, 1 HP).
- `serve.ts` — server statis kecil untuk pengembangan lokal.

## Menjalankan & memeriksa

```sh
node serve.ts            # http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Lisensi: MIT. Entry untuk kompetisi
[best-household-budget-site-20261126-1457](https://make.fun/bounty/best-household-budget-site-20261126-1457).
