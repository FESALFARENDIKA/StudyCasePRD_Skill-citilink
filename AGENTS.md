# AGENTS.md

**AI Coding Agent Instructions**  
**Project:** Peningkatan Pencarian Penerbangan Pulang-Pergi (PP) — Citilink Mobile  
**Version:** 1.1  
**Purpose:** Instruksi kerja teknis tingkat proyek bagi AI Coding Agent dalam mengimplementasikan aplikasi/prototipe berdasarkan spesifikasi UX-driven.

---

## 1. Project Context
Anda bertindak sebagai AI Software Engineer yang bertanggung jawab mengimplementasikan fitur **Peningkatan Pencarian Penerbangan Pulang-Pergi (PP) — Citilink Mobile**.

Fitur ini dirancang dari hasil riset UX (Worksheet 1–8) untuk menyelesaikan masalah utama pengguna saat mencari tiket pulang-pergi:
- Pengguna dapat menekan **"Temukan Penerbangan"** walau tanggal kembali PP belum diisi, lalu terjebak dalam *loading* lama tanpa penjelasan.
- Indikator *loading* statis tidak membedakan proses yang masih berjalan dengan kondisi galat (*error*) atau *timeout*.
- Tidak tersedia penjelasan penyebab dan langkah pemulihan (*Coba Lagi*, *Ubah Pencarian*) yang mempertahankan input pengguna.
- Kebutuhan pendukung: transparansi syarat dan periode berlaku promo serta akses bantuan *Customer Service* dengan estimasi waktu respons.

Jangan hanya membuat tampilan visual statis. Seluruh validasi, *state machine* pencarian, simulasi skenario waktu tunggu/kendala, pemulihan data, promo, dan bantuan wajib benar-benar berfungsi dan dapat diuji.

---

## 2. Mandatory Documentation
Sebelum menulis atau mengubah kode, baca dan pahami seluruh dokumen spesifikasi berikut (pada repositori ini, isi lengkap `PRD.md` dimuat langsung di [`README.md`](./README.md)):
1. `README.md` (*PRD.md*) — kebutuhan produk, ruang lingkup, aturan bisnis, dan persyaratan fungsional.
2. `UX-SPEC.md` — arsitektur informasi, spesifikasi halaman (`PAGE-01` s.d. `PAGE-07`), dan *user flow*.
3. `DESIGN-SYSTEM.md` — palet warna Citilink Mobile, tipografi, *spacing*, komponen, dan aksesibilitas.
4. `INTERACTION-SPEC.md` — aturan validasi PP, *state machine* status pencarian, ambang waktu (*ExtendedWait* & *Timeout*), dan pemulihan kendala.
5. `ACCEPTANCE-CRITERIA.md` — kriteria penerimaan (`AC-001` s.d. `AC-036`) dan standar pelaporan QA.

Dokumen-dokumen tersebut adalah sumber kebenaran utama. Apabila ditemukan konflik antardokumen:
- Identifikasi bagian yang bertentangan secara eksplisit.
- Jangan memilih interpretasi secara diam-diam.
- Klarifikasi kepada pengguna sebelum mengambil keputusan yang mengubah kebutuhan produk, lalu catat keputusan tersebut.

---

## 3. Core Development Principles

### 3.1 Specification-Driven Development
- Implementasikan fitur secara presisi sesuai 5 dokumen spesifikasi.
- Jangan menambahkan fitur di luar *In Scope* `PRD` pada `README.md` (seperti *checkout*, pembayaran, *login Google*, atau *check-in*).
- Jangan menghapus atau menyederhanakan validasi PP, pembaruan status *ExtendedWait*, maupun *state preservation*.

### 3.2 UX-First Implementation
- Utamakan kejelasan status pada **Moment of Truth** (saat menunggu dan memahami hasil/kendala pencarian).
- Gunakan bahasa Indonesia yang sederhana, langsung, dan bebas kode galat teknis pada setiap pesan pengguna.
- Pastikan input pengguna (rute, tanggal, penumpang, promo) tidak pernah hilang ketika validasi gagal, pencarian dibatalkan, atau pengguna menekan **Ubah Pencarian**.

### 3.3 Design Consistency
- Gunakan seluruh token dari `DESIGN-SYSTEM.md` (warna primer `#00843D`, netral, semantik, tipografi `Inter`, *spacing* kelipatan 4px, Lucide Icons).
- Jangan menggunakan warna acak di luar palet token.
- Setiap status pencarian dan validasi wajib menggabungkan warna, ikon, dan label teks.

### 3.4 Functional Completeness
- Setiap tombol (**Temukan Penerbangan**, **Tukar Rute**, **Batalkan Pencarian**, **Coba Lagi**, **Ubah Pencarian**, **Gunakan Promo**, **Hubungi Bantuan**) wajib berfungsi nyata.
- Sediakan mekanisme simulasi kondisi jaringan/layanan yang rapi (mis. melalui layanan *mock* terkonfigurasi atau panel kontrol QA terpisah yang tidak mengganggu UI utama) agar seluruh state (`Success`, `ExtendedWait`, `Timeout`, `Empty`, `Error`, `Promo Ineligible`) dapat diuji terhadap `ACCEPTANCE-CRITERIA.md`.

---

## 4. Development Workflow

### Phase 1 — Analyze
Sebelum menulis kode:
- Baca seluruh 5 dokumen spesifikasi.
- Petakan seluruh halaman (`PAGE-01` s.d. `PAGE-05`), *state machine* pencarian, dan komponen modular.
- Identifikasi ambiguitas atau konflik requirement.
- Output: ringkasan pemahaman, daftar fitur, rencana implementasi, dan daftar pertanyaan (jika ada).

### Phase 2 — Project Setup
- Periksa struktur proyek yang ada; jika belum ada, usulkan stack web modern (*mobile-first*, misalnya React + TypeScript + Vite + Tailwind CSS + Lucide Icons) dan jelaskan alasannya sebelum menetapkan stack.
- Siapkan token desain (`DESIGN-SYSTEM.md`), struktur folder modular, dan penyimpanan sesi (*sessionStorage* / state manager) untuk menjaga input pencarian.
- Siapkan layanan *mock* data penerbangan dan promo yang mendukung simulasi skenario normal, lambat (*ExtendedWait*), *timeout*, kosong (*Empty*), dan galat (*Error*).

### Phase 3 — Design Implementation
Implementasikan antarmuka berdasarkan `UX-SPEC.md` dan `DESIGN-SYSTEM.md` secara berurutan:
1. Layout utama & navigasi responsif (*bottom nav* mobile, *top/sidebar* desktop).
2. `PAGE-01`: Formulir Pencarian PP, *Date Picker* PP, Ringkasan Cek Data, dan pesan validasi inline.
3. `PAGE-02`: Tampilan Proses & Status Pencarian Dinamis (`Searching` & `ExtendedWait`) + *skeleton*.
4. `PAGE-03`: Daftar Hasil Penerbangan PP, *Empty State*, dan *Error/Timeout Recovery Panel*.
5. `PAGE-04`: Daftar & Detail Promo beserta banner kelayakan promo.
6. `PAGE-05`: Pusat Bantuan, panduan mandiri, dan kartu status/estimasi respons CS.

### Phase 4 — Functional Implementation
Implementasikan logika secara bertahap:
1. Validasi sisi klien lengkap (terutama pencegahan *loading* saat tanggal kembali PP kosong, asal = tujuan, tanggal masa lalu).
2. *State machine* pencarian (`Idle` → `Validating` → `Searching` → `ExtendedWait` → `Success` | `Empty` | `Error` | `Timeout`) lengkap dengan *AbortController* untuk pembatalan dan pencegahan *double submit*.
3. *State preservation* saat kembali ke formulir (**Ubah Pencarian**) atau mengulang pencarian (**Coba Lagi**).
4. Pengurutan hasil penerbangan PP (*Harga Termurah*, *Berangkat Paling Awal*, *Durasi Tersingkat*).
5. Evaluasi kelayakan kode promo (periode berlaku & rute) dengan penjelasan spesifik saat tidak berlaku.
6. Penerusan konteks pencarian terakhir ke halaman Bantuan/CS saat dibuka dari halaman kendala.

### Phase 5 — Validation
Setelah implementasi:
- Jalankan aplikasi dan uji seluruh alur secara langsung.
- Verifikasi seluruh kriteria **Must Have** dan **Should Have** pada `ACCEPTANCE-CRITERIA.md`.
- Uji responsivitas pada *viewport* Mobile (`< 640px`), Tablet (`640–1023px`), dan Desktop (`≥ 1024px`).
- Jalankan *automated tests* untuk logika validasi PP, transisi status pencarian, dan evaluasi promo.
- Jangan menyatakan selesai hanya karena kode berhasil dikompilasi.

---

## 5. Feature Implementation Rules

### 5.1 Flight Search Form & Validation
- Mode **Pulang-Pergi (PP)** wajib memvalidasi keberadaan **Tanggal Kepulangan** sebelum permintaan dikirim.
- Dilarang keras menampilkan layar *loading* apabila validasi formulir gagal.
- Tombol **Temukan Penerbangan** harus non-aktif saat pencarian sedang berlangsung.

### 5.2 Search Status & Thresholds
- `Searching` (0–5 detik): indikator progres + *skeleton* + teks status informatif.
- `ExtendedWait` (> 5 detik): pembaruan status otomatis berwarna *Warning* + teks kepastian + tombol **Batalkan Pencarian**.
- `Timeout` (≥ 15 detik): hentikan permintaan aktif, tampilkan panel *Timeout* dengan tombol **Coba Lagi** dan **Ubah Pencarian**.
- Semua perubahan status diumumkan melalui `aria-live`.

### 5.3 Recovery & State Preservation
- Menekan **Ubah Pencarian** atau **Batalkan Pencarian** tidak boleh mengosongkan input yang telah diisi pengguna.
- Menekan **Coba Lagi** menggunakan parameter pencarian terakhir tanpa meminta pengguna mengetik ulang.

### 5.4 Promo & Customer Service
- Detail promo wajib menampilkan kode, potongan, periode pemesanan, periode terbang, rute berlaku, dan syarat ketentuan.
- Promo yang tidak memenuhi syarat tidak boleh memblokir tampilan jadwal reguler; tampilkan banner alasan ketidaklayakan secara jelas.
- Halaman Bantuan wajib menampilkan panduan mandiri dan estimasi waktu respons CS.

---

## 6. Component Architecture
Gunakan pendekatan *component-based architecture* yang modular dan memisahkan *business logic* dari komponen presentasi:

```text
src/
├── components/
│   ├── layout/          # AppShell, BottomNav, TopBar
│   ├── search/          # SearchForm, AirportPicker, RoundTripDatePicker, PassengerSelector, SearchSummaryBar
│   ├── status/          # SearchProgressView, ExtendedWaitBanner, ErrorRecoveryPanel, EmptyFlightState
│   ├── flights/         # FlightCard, FlightList, SortBar
│   ├── promo/           # PromoCard, PromoDetailModal, PromoStatusBanner
│   ├── help/            # TroubleshootingAccordion, CsStatusCard
│   └── ui/              # Button, Input, Badge, Card, Modal, BottomSheet, Toast
├── pages/               # SearchPage, SearchingPage, ResultsPage, PromoPage, HelpPage
├── services/            # flightSearchService, promoService, mockScenarios
├── hooks/               # useFlightSearch, useSearchFormValidation, useSessionSearchState
├── utils/               # dateValidation, promoEligibility, formatters
├── types/               # flight, searchState, promo, help
├── styles/              # tokens.css / tailwind config
└── tests/               # validation.test, searchStateMachine.test, promo.test
```

Ketentuan:
- Hindari menempatkan seluruh aplikasi dalam satu berkas monolitik.
- Gunakan kembali komponen dasar (`ui/`) di seluruh halaman.
- Gunakan penamaan berkas, fungsi, dan tipe data yang deskriptif.

---

## 7. Code Quality Rules
- **Readability & Maintainability:** Kode bersih, terstruktur, dan mudah dipelihara.
- **Separation of Concerns:** Pisahkan validasi, *state machine* pencarian, dan layanan *mock* dari komponen tampilan.
- **Type Safety:** Gunakan TypeScript (atau sistem tipe setara) untuk seluruh model data pencarian, jadwal, status, dan promo.
- **Explicit Error Handling:** Tangani seluruh kondisi *offline*, *timeout*, *abort*, dan galat server secara eksplisit.
- **Larangan:** Jangan menyembunyikan *error*, jangan membuat tombol tidak berfungsi, dan jangan menambahkan dependensi tanpa alasan teknis jelas.

---

## 8. Responsive Design Rules
Pastikan seluruh halaman berfungsi baik pada:
- Mobile: `< 640px` (*primary target*)
- Tablet: `640–1023px`
- Desktop: `≥ 1024px`
- Wide Desktop: `≥ 1440px`

Periksa khusus: *bottom navigation*, formulir PP, *date picker* rentang tanggal, *skeleton loading*, panel *error/recovery*, kartu hasil penerbangan, dan detail promo agar tidak terjadi *horizontal overflow* atau teks terpotong.

---

## 9. Testing Requirements
Gunakan `ACCEPTANCE-CRITERIA.md` sebagai acuan wajib. Minimal uji:
- **Validation Testing:** Tanggal kembali PP kosong (`AC-002`), asal = tujuan (`AC-003`), tanggal masa lalu / tanggal kembali < tanggal berangkat (`AC-004`), perpindahan mode PP ↔ Sekali Jalan (`AC-028`).
- **Search State & Recovery Testing:** Pencarian normal (`AC-001`, `AC-007`), *ExtendedWait* (`AC-008`), *Timeout* (`AC-009`), pembatalan pencarian (`AC-010`), pencegahan klik ganda (`AC-011`), *offline/error* (`AC-012`, `AC-027`), *Empty* (`AC-013`), **Coba Lagi** (`AC-014`), dan **Ubah Pencarian** dengan mempertahankan data (`AC-015`).
- **Promo & Help Testing:** Detail syarat promo (`AC-018`), promo tidak memenuhi syarat (`AC-019`), serta panduan mandiri & estimasi waktu respons CS (`AC-020`).
- **Responsive & Visual Testing:** Mobile, Tablet, Desktop (`AC-022`, `AC-023`, `AC-024`).

Laporkan hasil menggunakan status `Pass`, `Fail`, `Blocked`, atau `Not Tested` beserta bukti nyata. Jangan pernah menandai `Pass` tanpa bukti pengujian.

---

## 10. Visual Validation
Bandingkan hasil implementasi aktual di peramban terhadap `UX-SPEC.md`, `DESIGN-SYSTEM.md`, dan `INTERACTION-SPEC.md`:
- Struktur dan hierarki halaman (`PAGE-01` s.d. `PAGE-05`).
- Ketepatan token warna `#00843D` serta warna semantik status pencarian.
- Kejelasan kombinasi warna + ikon + teks pada setiap status.
- Responsivitas dan tidak adanya *horizontal overflow* di layar mobile.

---

## 11. Scope Control
**Termasuk ruang lingkup (v1.1):** Formulir Pencarian PP & validasi proaktif, View Mode Switcher (`Mobile App` & `Desktop Web`), Ringkasan Cek Data, Status Pencarian Dinamis (`Searching`, `ExtendedWait`, `Timeout`, `Error`, `Empty`, `Success`), 5 fitur pelengkap UX (Live Step Progress, Kalender Rentang PP & Date Strip, Searchable Airport Picker & Recent Searches, Live Promo Check, Compare Flights), Pemulihan dengan *state preservation*, Pembayaran Prototipe, Tab Tiket Saya, Unduh E-Tiket PNG/PDF, Bantuan & Estimasi Respons CS, serta desain responsif.

**Di luar ruang lingkup (dilarang ditambahkan otomatis):** *Payment gateway* uang nyata/produksi, *Login with Google*, registrasi akun, *check-in online*, pemilihan kursi pesawat, penambahan bagasi berbayar, dan integrasi GDS produksi.

---

## 12. Decision and Assumption Management
Apabila terdapat detail teknis yang belum ditentukan (mis. daftar bandara *mock* atau penempatan kontrol simulasi QA):
- Pilih solusi sederhana yang mendukung pengujian seluruh skenario `ACCEPTANCE-CRITERIA.md`.
- Dokumentasikan asumsi secara eksplisit pada laporan atau `DECISIONS.md`.
- Jangan mengubah *requirement* inti pengguna secara sepihak.

---

## 13. Completion Report
Setiap tahap implementasi diakhiri dengan laporan ringkas yang memuat:
1. **Implementation Summary:** Fitur, halaman, dan komponen yang berhasil dibangun.
2. **Acceptance Criteria Status:** Daftar kriteria yang `Pass`, `Fail`, dan `Not Tested` disertai bukti.
3. **Known Issues:** Bug, batasan simulasi, atau dependensi yang belum tersedia.
4. **Next Steps:** Prioritas perbaikan lanjutan.

Jangan menyatakan aplikasi selesai apabila masih terdapat kriteria **Must Have** yang berstatus `Fail` atau `Not Tested`.

---

## 14. Final Instruction
Urutan prioritas implementasi:
1. Kebenaran fungsi dan validasi pencarian PP.
2. Kesesuaian kebutuhan pengguna (UX-01 s.d. UX-06) pada *Moment of Truth*.
3. Kesesuaian UX dan perilaku interaksi (`UX-SPEC.md` & `INTERACTION-SPEC.md`).
4. Konsistensi visual (`DESIGN-SYSTEM.md`).
5. Kualitas kode, aksesibilitas, dan keterujian.

**Prinsip utama:** *Build what is specified, validate what is built, and report what is not yet complete.*

---

*End of AGENTS.md v1.1*
