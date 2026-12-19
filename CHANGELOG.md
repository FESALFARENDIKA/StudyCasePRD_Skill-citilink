# Changelog

Seluruh perubahan penting pada proyek **Citilink Mobile — Peningkatan Pencarian Penerbangan Pulang-Pergi (PP)** (Eksperimen B: PRD + UX Skill) dicatat pada berkas ini.

Format mengacu pada [Keep a Changelog](https://keepachangelog.com/id/1.0.0/).

---

## [1.2.0] - 2026-12-19

### Added
- Menambahkan skrip pelacakan **Microsoft Clarity** (`zuzf9gl1b5`) pada `index.html` untuk merekam alur interaksi, durasi tugas, *dead click*, dan metrik kinerja selama *Usability Testing* (Worksheet 13).
- Menambahkan dokumen perbandingan lengkap Eksperimen A (*PRD Only*) dan Eksperimen B (*PRD + UX Skill*) pada [`PERBANDINGAN.md`](./PERBANDINGAN.md) serta menautkannya pada `README.md`.

---

## [1.1.0] - 2026-12-06

### Added
- **View Mode Switcher (`Mobile App` / `Desktop Web`):** Menjadikan tampilan bingkai *smartphone* (`420px`) sebagai mode bawaan di `AppShell.tsx` sekaligus menyediakan mode `Desktop Web` dengan tata letak hasil 2 kolom.
- **5 Fitur Pelengkap UX:**
  1. *Live 3-Step Search Checklist* dan hitung mundur *timeout* pada `SearchingPage.tsx`.
  2. Kalender rentang tanggal PP interaktif (`RoundTripCalendarModal.tsx`) dan bar geser tanggal ±3 hari (`DatePriceStrip.tsx`) dengan *date shifting* otomatis.
  3. Pemilih bandara dengan pencarian cepat (`AirportPickerModal.tsx`) dan Riwayat Pencarian Terakhir (`useRecentSearches.ts`).
  4. Pemeriksaan kelayakan kode promo secara *real-time* di `SearchFormPage.tsx` sebelum tombol cari ditekan.
  5. Fitur bandingkan hingga 3 jadwal penerbangan berdampingan (`CompareFlightsModal.tsx`).
- **Pembayaran Prototipe & Unduh E-Tiket:**
  - Halaman konfirmasi penumpang & simulasi pembayaran (`CheckoutPage.tsx`).
  - Halaman E-Tiket dengan Kode Booking PNR, QR Code deterministik, **Unduh E-Tiket (PNG)** berbasis Canvas 2D (`ticketDownload.ts`), dan **Cetak / Simpan PDF** (`@media print`).
  - Tab **Tiket Saya** (`MyTicketsPage.tsx` & `useBookedTickets.ts`) untuk mengakses dan mengunduh ulang tiket tersimpan.
- Menambahkan unit test baru untuk validasi penumpang, perhitungan total booking, generator PNR/e-tiket, pergeseran tanggal PP, dan generator matriks QR.

### Changed
- Memperbarui seluruh spesifikasi (`README.md`, `UX-SPEC.md`, `DESIGN-SYSTEM.md`, `INTERACTION-SPEC.md`, `ACCEPTANCE-CRITERIA.md`, `AGENTS.md`) ke versi **`1.1`** agar sinkron 100% dengan implementasi.

---

## [1.0.0] - 2026-11-27

### Added
- Menjadikan `README.md` di root repositori sebagai dokumen **PRD lengkap** disertai navigasi spesifikasi dan panduan menjalankan proyek.
- Menyalin seluruh dokumen UX Skill ke root repositori (`UX-SPEC.md`, `DESIGN-SYSTEM.md`, `INTERACTION-SPEC.md`, `ACCEPTANCE-CRITERIA.md`) serta `AGENTS.md`.
- Menambahkan `CHANGELOG.md` dan `.gitignore` untuk persiapan repositori GitHub terpisah dari repositori *PRD-only*.
- Menambahkan konfigurasi deployment web: GitHub Actions workflow `.github/workflows/deploy.yml` untuk publikasi otomatis ke GitHub Pages dan `vercel.json` untuk deployment Vercel.

### Changed
- Mengatur `base: './'` pada `vite.config.ts` agar hasil kompilasi aset statis berjalan dengan benar pada *subpath* GitHub Pages maupun root domain.

---

## [0.4.0] - 2026-11-27

### Added
- Menambahkan 14 kasus uji otomatis berbasis Vitest pada `src/tests/citilink.test.ts` yang mencakup `AC-001` s.d. `AC-004`, `AC-007` s.d. `AC-010`, `AC-013`, `AC-018`, `AC-019`, `AC-027`, dan `AC-028`.

### Fixed
- Memperbaiki pemeriksaan kondisi *offline* pada `src/services/flightSearchService.ts` dari `!navigator.onLine` menjadi `navigator.onLine === false` agar tidak menghasilkan *false positive* pada lingkungan pengujian Node.js.

---

## [0.3.0] - 2026-11-27

### Added
- Mengimplementasikan 5 halaman utama sesuai `UX-SPEC.md`:
  - `PAGE-01`: `SearchFormPage.tsx` (formulir PP/Sekali Jalan, tukar rute, pemilih penumpang, validasi proaktif tanggal kembali PP, dan Ringkasan Cek Data).
  - `PAGE-02`: `SearchingPage.tsx` (status dinamis `Searching` → `ExtendedWait` > 5 detik, *skeleton cards*, `aria-live`, dan tombol **Batalkan Pencarian**).
  - `PAGE-03`: `ResultsPage.tsx` (daftar jadwal berangkat & pulang PP, pengurutan, banner kelayakan promo, *Empty State*, serta panel pemulihan **Coba Lagi**, **Ubah Pencarian**, dan **Hubungi Bantuan**).
  - `PAGE-04`: `PromoPage.tsx` (daftar dan detail syarat, rute, serta periode berlaku promo).
  - `PAGE-05`: `HelpPage.tsx` (panduan mandiri *accordion*, status online & estimasi waktu respons CS 5–10 menit, dan pelampiran otomatis konteks kendala terakhir).
- Mengimplementasikan *state machine* pencarian lengkap dengan `AbortController`, pencegahan *double submit*, dan *sessionStorage state preservation* (`useSessionSearchState.ts`).
- Menambahkan Panel Simulasi QA pada `AppShell.tsx` dengan 6 skenario uji (`normal`, `slow_success`, `timeout`, `empty`, `offline`, `server_error`).

---

## [0.2.0] - 2026-11-27

### Added
- Inisialisasi proyek React 19, TypeScript 5.7, Vite 6, Tailwind CSS v4, dan Lucide Icons dengan token warna Citilink (`#00843D`) sesuai `DESIGN-SYSTEM.md`.
- Penyusunan tipe data (`src/types/flight.ts`), data *mock* bandara/penerbangan/promo (`src/services/mockData.ts`), validasi formulir PP (`src/utils/validation.ts`), dan evaluasi kelayakan promo (`src/utils/promoEligibility.ts`).

---

## [0.1.0] - 2026-11-27

### Added
- Penyusunan 6 dokumen spesifikasi UX-driven berdasarkan analisis Worksheet 1–8 (`PRD`, `UX-SPEC`, `DESIGN-SYSTEM`, `INTERACTION-SPEC`, `ACCEPTANCE-CRITERIA`, `AGENTS`).
