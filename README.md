<p align="center"><img src="images/logo-full.png" alt="Cisauk Peduli: Meraih Maslahat Untuk Pahala Akhirat" width="520"></p>

# Fikih Praktis Janaiz

**Meraih Maslahat Untuk Pahala Akhirat**

## Tentang Kami

**Cisauk Peduli** adalah inisiatif sosial warga Cisauk Suradita untuk masyarakat Cisauk dan sekitarnya. Aplikasi ini gratis, sebagai bentuk kontribusi Cisauk Peduli dalam mengedukasi masyarakat tentang ahkam janaiz. Silakan dibagikan kepada siapa pun yang membutuhkan.

Panduan ringkas mengurus jenazah menurut fikih Syafi'i, untuk keluarga dan pengurus DKM/RT. Web app statis (PWA) yang bisa dibuka offline setelah kunjungan pertama. Tanpa akun, tanpa pelacakan.

## Status

Versi 0.1. **Isi fikih belum ditinjau oleh reviewer/ustadz.** Setiap bagian punya badge status verifikasi di dalam app. Untuk kasus khusus, tanyakan kepada ahli ilmu.

## Menjalankan

```
python3 -m http.server 8080
```

Lalu buka http://localhost:8080. Membuka `index.html` langsung dari berkas tidak bisa, karena app memuat `data/content.json`.

## Struktur

- `data/content.json`: seluruh isi modul, pintasan situasi, sinonim pencarian, status verifikasi
- `images/`: ilustrasi dan ikon
- `sw.js`: service worker (cache-first) untuk mode offline
- `index.html`, `app.js`, `styles.css`

## Rujukan

Berbasis fikih mazhab Syafi'i (Minhaj ath-Thalibin, al-Majmu', Fath al-Mu'in). Rincian rujukan ada di dalam app (menu Setelan, Rujukan dan metodologi).
