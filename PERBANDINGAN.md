# Perbandingan Eksperimen A (PRD Only) dan Eksperimen B (PRD + UX Skill)

**Penyusun:** Fesal Farendika (NIM `202310370311337`) — Rekayasa Interaksi C  
**Studi Kasus:** Citilink Mobile — Peningkatan Pencarian Penerbangan Pulang-Pergi (PP), Transparansi Status Pencarian, dan Pemulihan Kendala  
**Repositori Eksperimen A (PRD Only):** https://github.com/FESALFARENDIKA/StudyCasePRD-citilink  
**Website Live Eksperimen A:** https://fesalfarendika.github.io/StudyCasePRD-citilink/  
**Repositori Eksperimen B (PRD + UX Skill):** https://github.com/FESALFARENDIKA/StudyCasePRD_Skill-citilink  
**Website Live Eksperimen B:** https://fesalfarendika.github.io/StudyCasePRD_Skill-citilink/

---

## 1. Tujuan Perbandingan

Dokumen ini membandingkan hasil perancangan dan implementasi prototipe Citilink Mobile yang dibangun hanya menggunakan dokumen **Product Requirements Document (PRD Only / Eksperimen A)** dengan prototipe yang dibangun menggunakan paket spesifikasi lengkap **PRD + UX Skill (Eksperimen B)**. Seluruh poin perbandingan didasarkan pada pemeriksaan langsung berkas dokumentasi, kode sumber (`src/`), pengujian otomatis, dan hasil pengujian *usability* pada kedua repositori.

---

## 2. Tabel Perbandingan Menyeluruh

| Aspek Perbandingan | Eksperimen A — PRD Only (`StudyCasePRD-citilink`) | Eksperimen B — PRD + UX Skill (`StudyCasePRD_Skill-citilink`) |
|---|---|---|
| **Dokumen Spesifikasi** | 1 dokumen utama (`PRD.txt` / `PRD.pdf` / `PRD.tex` yang disatukan ke `README.md`) + `CHANGELOG.md` + `CONTRIBUTING.md`. | 7 dokumen saling terhubung: `README.md` (PRD), `UX-SPEC.md` (IA & 7 halaman), `DESIGN-SYSTEM.md`, `INTERACTION-SPEC.md`, `ACCEPTANCE-CRITERIA.md` (36 skenario `AC-001`–`AC-036`), `AGENTS.md`, dan `CHANGELOG.md`. |
| **Bahasa & Tipe Kode** | React 19 + **JavaScript (`.jsx`)** tanpa pengecekan tipe statis, Vite 8, Tailwind CSS v4. | React 19 + **TypeScript ketat (`tsc -b`)**, Vite 6, Tailwind CSS v4. |
| **Modularitas Kode (`src/`)** | **11 berkas** (komponen datar di `src/components/` dan 1 berkas data `flightData.js`). | **28 berkas** terstruktur per domain (`components/booking`, `flights`, `help`, `layout`, `promo`, `search`, `status`, `hooks/`, `services/`, `types/`, `utils/`, `tests/`). |
| **Pengujian Otomatis (Unit Test)** | **0 unit test** (hanya linter `oxlint`). | **14 automated unit tests (`Vitest`)** yang diverifikasi otomatis sebelum *deploy*. |
| **Validasi Form & Pencarian PP** | Validasi dasar rute/tanggal, `AirportPickerModal`, `QuickEditModal`, dan `SearchSummaryCard`. | Validasi proaktif tanggal kembali PP sebelum *loading* + sorotan *inline*, *Searchable Airport Picker*, **Kalender Rentang PP Visual**, **Riwayat Pencarian Terakhir**, dan *Date Price Strip* ±3 hari. |
| **Transparansi Status & Pemulihan** | 4 status (*Sedang Mencari*, *Berhasil*, *Jadwal Tidak Ditemukan*, *Terjadi Kendala*), progres 4 langkah, hitung detik, tombol *Coba Lagi*, *Ubah Rute*, *Ubah Tanggal*, geser ±1 hari, simpan di `localStorage`. | *State machine* eksplisit (`Searching` → `ExtendedWait` >5 dtk dengan hitung mundur → `Timeout` 15 dtk → *Empty State* / *Offline* / *Server Error*), pencegahan klik ganda tombol cari, tombol *Coba Lagi*, *Ubah Pencarian*, dan retensi data sesi. |
| **Fitur Pendukung Riset WS5 (Promo & CS)** | Memiliki `PromoView` (syarat, periode, cek kelayakan), **belum memiliki** halaman Bantuan & *Customer Service* terdedikasi (temuan U2 WS5). | Memiliki halaman **Promo** dengan cek kelayakan *real-time* (termasuk status *expired*) **dan** halaman **Bantuan & Customer Service** dengan panduan mandiri serta estimasi waktu respons (menjawab U2 & U3 WS5). |
| **Fitur Pelengkap & Alur End-to-End** | Berhenti pada pemilihan hasil pencarian PP (`FR-01`–`FR-07`). | Dilengkapi **Bandingkan Jadwal** (maks. 3 penerbangan), alur **Checkout & Pembayaran Prototipe**, tab **Tiket Saya**, serta **Unduh E-Tiket (PNG)** dan **Cetak/Simpan PDF** (`@media print`). |
| **Mode Tampilan (Mobile / Web)** | Tersedia pengalih *Tampilan Mobile* & *Tampilan Website* (`v0.2.0`). | Tersedia pengalih *Mobile App Frame* (`420px`) & *Desktop Web* multi-kolom. |
| **CI/CD & Monitoring UX** | Awalnya berjalan lokal (workflow GitHub Pages ditambahkan pada `v0.4.0`), belum terintegrasi pelacakan perilaku pengguna. | Sejak awal memiliki CI/CD GitHub Actions (`npm ci` → `npm test` → `npm run build` → GitHub Pages) + `vercel.json`, serta terintegrasi **Microsoft Clarity** untuk pengujian *usability* nyata (`n = 5`, SUS `80,5`). |

---

## 3. Analisis Perbedaan Dampak pada Kualitas UX dan Implementasi

### 3.1 Keunggulan Pendekatan PRD + UX Skill (Eksperimen B)
1. **Ketertelusuran kebutuhan hingga kode dan pengujian (*traceability*):** Kehadiran `UX-SPEC.md`, `INTERACTION-SPEC.md`, dan `ACCEPTANCE-CRITERIA.md` (36 kriteria `AC-001`–`AC-036`) membuat setiap perilaku *edge case* (seperti transisi *Extended Wait* >5 detik, pencegahan klik ganda, dan pemisahan *empty state* dari *error*) terdefinisi jelas sebelum pengkodean dan langsung terverifikasi melalui 14 unit test Vitest.
2. **Konsistensi visual dan arsitektur informasi:** `DESIGN-SYSTEM.md` menyatukan token warna Citilink (`#00843D`), pola komponen, status non-color-only, dan tata letak responsif, sehingga pengembangan 7 halaman (`PAGE-01`–`PAGE-07`) tetap terstruktur dalam 28 berkas TypeScript.
3. **Cakupan temuan riset lebih utuh:** Kebutuhan pendukung dari responden U2 (akses bantuan *Customer Service* dengan perkiraan waktu respons) dan pengalaman pasca-pencarian (bandingkan jadwal, checkout, dan e-tiket) terakomodasi dalam satu alur prototipe yang utuh.

### 3.2 Kelebihan PRD Only (Eksperimen A) dan Trade-off yang Teramati
1. **Lebih cepat dibangun dan lebih ringkas:** Dengan 11 berkas JavaScript tanpa dokumen spesifikasi terpisah, Eksperimen A lebih cepat diselesaikan untuk memvalidasi konsep inti (`FR-01`–`FR-07`) dan menghasilkan *bundle* produksi yang lebih ringan (~300 kB JS dibanding ~358 kB JS pada Eksperimen B).
2. **Pelajaran dari pengujian *usability* Eksperimen B (`n = 5`):** Penambahan komponen visual yang lebih kaya tidak otomatis bebas hambatan. Pada pengujian *usability* Eksperimen B dengan lima peserta (`U1`–`U5`), meski tingkat keberhasilan mencapai 100% dan skor SUS mencapai 80,5 (Grade A), kelima peserta sempat menekan tombol *Terapkan* pada **Kalender Rentang PP Visual** sebelum memilih tanggal pulang, dan dua peserta mengalami *dead click* pada *header* bingkai ponsel. Temuan ini menegaskan bahwa spesifikasi UX yang rinci tetap wajib divalidasi melalui *usability testing* bersama pengguna nyata.

---

## 4. Kesimpulan Perbandingan

Pendekatan **PRD Only** cocok untuk prototipe eksplorasi cepat dengan ruang lingkup fitur inti yang sempit, tetapi rentan menghasilkan ambiguitas perilaku interaksi, ketiadaan pengujian otomatis, dan terlewatnya kebutuhan pendukung seperti halaman bantuan *Customer Service*. Sebaliknya, pendekatan **PRD + UX Skill** menghasilkan dokumentasi yang terstruktur, kode TypeScript yang modular dan teruji otomatis (14 unit test), pemenuhan riset pengguna yang lebih menyeluruh, serta kesiapan *deployment* dan evaluasi UX yang terukur.
