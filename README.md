# Citilink Mobile — Peningkatan Pencarian Penerbangan Pulang-Pergi (PP)

> **Eksperimen B (UX-Driven: PRD + UX Skill Lengkap)** — Repositori khusus implementasi berbasis dokumentasi lengkap (terpisah dari repositori *PRD-only* / Eksperimen A).

**Penyusun:** Fesal Farendika (NIM `202310370311337`) — Rekayasa Interaksi C  
**Tech Stack:** React 19, TypeScript, Vite 6, Tailwind CSS v4, Lucide Icons, Vitest  
**Sumber Riset:** Worksheet 1–8 Mata Kuliah Rekayasa Interaksi

---

## Daftar Dokumentasi Repositori

| Dokumen | Peran | Tautan |
| :--- | :--- | :--- |
| **PRD (dokumen ini)** | Kebutuhan produk, *user problem*, persona, ruang lingkup, dan kriteria penerimaan | [`README.md`](./README.md) |
| **UX Specification** | Arsitektur informasi, 7 halaman (`PAGE-01` s.d. `PAGE-07`), *Mobile App Frame* & *Desktop Web* | [`UX-SPEC.md`](./UX-SPEC.md) |
| **Design System** | Token warna Citilink (`#00843D`), komponen kalender, compare, e-tiket, dan `@media print` | [`DESIGN-SYSTEM.md`](./DESIGN-SYSTEM.md) |
| **Interaction Specification** | Aturan validasi PP, *state machine* pencarian, 5 fitur pelengkap, & checkout/unduh e-tiket | [`INTERACTION-SPEC.md`](./INTERACTION-SPEC.md) |
| **Acceptance Criteria** | 36 skenario penerimaan terukur (`AC-001` s.d. `AC-036`) dan format laporan QA | [`ACCEPTANCE-CRITERIA.md`](./ACCEPTANCE-CRITERIA.md) |
| **Agent Instructions** | Instruksi teknis 5 fase untuk AI Coding Agent | [`AGENTS.md`](./AGENTS.md) |
| **Perbandingan PRD vs PRD+UX Skill** | Analisis perbandingan lengkap Eksperimen A (*PRD Only*) vs Eksperimen B (*PRD + UX Skill*) | [`PERBANDINGAN.md`](./PERBANDINGAN.md) |
| **Changelog** | Catatan riwayat perubahan versi dokumen dan implementasi | [`CHANGELOG.md`](./CHANGELOG.md) |

---

## Menjalankan & Menguji Aplikasi Secara Lokal

```bash
npm install
npm run dev       # Jalankan server lokal di http://localhost:5173
npm test          # Jalankan 14 unit test (Vitest)
npm run build     # Verifikasi TypeScript & production build ke folder dist/
```

*(Pengguna Windows PowerShell dengan ExecutionPolicy terbatas dapat menggunakan `npm.cmd` sebagai pengganti `npm`.)*

### Menguji Skenario UX dengan Panel Simulasi QA
Aplikasi memakai data penerbangan dan promo *mock* yang dilengkapi **Panel Simulasi** pada pojok kanan atas *header* untuk memverifikasi seluruh skenario `ACCEPTANCE-CRITERIA.md`:
1. **Normal (`1,4 dtk`):** Menampilkan jadwal berangkat dan pulang PP beserta pengurutan.
2. **Loading Lama → Berhasil (`7 dtk`):** Memicu transisi `Searching` → `ExtendedWait` (> 5 dtk) sebelum hasil muncul.
3. **Timeout (`15 dtk`):** Menghentikan proses secara terkendali saat batas waktu habis dan menampilkan tombol **Coba Lagi** & **Ubah Pencarian**.
4. **Jadwal Tidak Ditemukan:** Menampilkan *empty state* informatif tanpa menghapus input.
5. **Koneksi Terputus / Kendala Layanan:** Menampilkan pesan non-teknis beserta langkah pemulihan dan akses CS yang membawa konteks pencarian terakhir.

---

## Deployment Web (`apps/web`)

- **Live Web App Eksperimen B (PRD + UX Skill):** https://fesalfarendika.github.io/StudyCasePRD_Skill-citilink/
- **Live Web App Eksperimen A (PRD Only):** https://fesalfarendika.github.io/StudyCasePRD-citilink/
- **Dokumen Perbandingan Lengkap (4.10):** [`PERBANDINGAN.md`](./PERBANDINGAN.md)

Repositori ini dikonfigurasi agar siap di-deploy ke **GitHub Pages** maupun **Vercel**:
- **GitHub Pages (Otomatis):** Menggunakan workflow [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) yang menjalankan `npm ci`, `npm test`, `npm run build`, dan menerbitkan folder `dist/` setiap kali terjadi `push` ke branch `main`.
  - Pastikan di GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
- **Vercel:** Menggunakan [`vercel.json`](./vercel.json) dengan *preset* Vite dan direktori output `dist`.

---

# PRODUCT REQUIREMENTS DOCUMENT (PRD)

**Fitur:** Peningkatan Pencarian Penerbangan Pulang-Pergi (PP), Pemesanan & E-Tiket Prototipe — Citilink Mobile  
**Versi:** 1.1  
**Status:** Updated (v1.1)  
**Jenis Produk:** Fitur aplikasi mobile layanan penerbangan (Citilink Mobile Application)  
**Sumber Riset:** Worksheet 1–8 Mata Kuliah Rekayasa Interaksi (Fesal Farendika, NIM 202310370311337)

---

## 1. Product Overview

### 1.1 Latar Belakang
Citilink Mobile digunakan pengguna untuk mencari informasi penerbangan, memesan tiket, mengelola akun, serta mengakses promo penerbangan melalui perangkat mobile. Berdasarkan analisis UX (*UX Detective*) dan riset pengguna melalui observasi ulasan Google Play Store serta wawancara terhadap lima responden mahasiswa pengguna Citilink Mobile (U1–U5), ditemukan kendala utama pada alur pencarian penerbangan pulang-pergi (PP).

Ketika pengguna memilih jenis perjalanan pulang-pergi namun belum mengisi tanggal kembali, tombol **"Temukan Penerbangan"** tetap dapat ditekan. Aplikasi kemudian menampilkan animasi *loading* dengan teks *"masih mencari"* dalam waktu yang cukup lama tanpa menjelaskan bahwa data belum lengkap atau sedang terjadi kendala. Kondisi tersebut membuat pengguna kesulitan membedakan apakah sistem masih memproses pencarian atau mengalami gangguan, memicu kebingungan dalam menentukan langkah selanjutnya, serta mendorong pengguna beralih ke aplikasi pemesanan tiket lain.

Selain masalah inti tersebut, riset menemukan dua kebutuhan pendukung: pengguna mengalami respons *Customer Service* (CS) yang lambat saat meminta bantuan (U2) serta ketidakjelasan syarat, ketentuan, dan periode berlaku promo ketika promo tidak muncul pada pencarian (U3).

Untuk mengatasi permasalahan tersebut, dikembangkan peningkatan pada fitur **Pencarian Penerbangan Pulang-Pergi (PP)** yang menghadirkan validasi kelengkapan data sebelum pencarian dikirim, indikator status pencarian yang jelas dan informatif, pesan kendala berbahasa sederhana beserta arahan pemulihan, serta transparansi informasi promo dan akses bantuan.

### 1.2 Product Vision
Menyediakan pengalaman pencarian penerbangan pulang-pergi pada Citilink Mobile yang jelas, responsif, dan terpercaya sehingga pengguna selalu memahami status proses pencarian, mengetahui penyebab apabila hasil belum muncul, dan dapat menentukan tindakan selanjutnya tanpa kebingungan.

### 1.3 Target Pengguna
Pengguna aplikasi Citilink Mobile yang mencari atau merencanakan perjalanan udara, khususnya penerbangan pulang-pergi (PP) melalui perangkat mobile (termasuk segmen mahasiswa dan pengguna sesekali yang mencari tiket pulang kampung atau liburan serta membandingkan jadwal dan harga).

---

## 2. User Problem

Berdasarkan hasil *UX Detective* (Worksheet 1–2), observasi ulasan Google Play Store (Worksheet 4), wawancara lima responden U1–U5 (Worksheet 5), *Empathy Map* dan *User Persona* (Worksheet 6), serta *User Journey Map* (Worksheet 7), ditemukan permasalahan utama berikut:

1. **Data pencarian PP belum lengkap tidak divalidasi dengan jelas:** Saat tanggal kembali belum diisi pada pencarian pulang-pergi, pengguna tetap dapat menekan tombol **"Temukan Penerbangan"** dan hanya melihat proses *loading* tanpa penjelasan data yang kurang.
2. **Ketidakjelasan status pencarian saat *loading* berlangsung lama (UX-01 & UX-04):** Indikator *loading* statis bertuliskan *"masih mencari"* tidak membantu pengguna membedakan proses yang masih berjalan dengan kondisi galat (*error*) atau gangguan sistem (U1, U2, U5).
3. **Tidak ada penjelasan penyebab hasil pencarian belum muncul (UX-02):** Pengguna tidak mengetahui apakah kegagalan disebabkan oleh data yang kurang, jadwal penerbangan yang tidak tersedia, koneksi internet, atau kendala aplikasi (U1, U4, U5).
4. **Tidak tersedia arahan tindakan pemulihan (UX-03):** Ketika pencarian tertunda atau gagal, pengguna tidak diberikan petunjuk langkah selanjutnya seperti mencoba ulang atau mengubah tanggal/rute, sehingga berpotensi meninggalkan aplikasi dan beralih ke layanan pemesanan lain (U1, U2, U3).
5. **Kejelasan informasi pendukung masih terbatas (kebutuhan pendukung):** Respons *Customer Service* dirasakan lambat tanpa kejelasan estimasi waktu bantuan (U2), dan syarat serta periode berlaku promo belum tersampaikan secara transparan saat promo tidak muncul (U3).

### Problem Statement
Pengguna yang mencari penerbangan pulang-pergi (PP) pada Citilink Mobile membutuhkan informasi status pencarian dan kelengkapan data yang jelas karena saat tanggal kembali belum diisi atau proses pencarian mengalami kendala, aplikasi menampilkan proses *loading* cukup lama tanpa menjelaskan penyebab maupun langkah lanjutan yang harus dilakukan.

### Design Challenge
*How might we* membantu pengguna mengetahui dan menyelesaikan data pencarian penerbangan pulang-pergi yang belum lengkap serta memahami status dan kendala pencarian sehingga pengguna dapat melakukan pencarian dengan lebih lancar?

---

## 3. User Persona

**Nama:** Teddy Febriansyah (Persona Samaran)  
**Usia:** 20 tahun  
**Pekerjaan:** Mahasiswa aktif (pengguna sesekali Citilink Mobile)  
*Catatan keterbatasan data: Persona disintesis secara kualitatif dari wawancara lima mahasiswa berusia 19–21 tahun (U1–U5) dan ringkasan observasi ulasan Google Play Store.*

### Karakteristik
- Menggunakan Citilink Mobile secara sesekali saat memiliki rencana perjalanan (pulang kampung atau liburan).
- Memasukkan kota asal, kota tujuan, tanggal berangkat, dan tanggal pulang, lalu memeriksa kembali data sebelum menekan tombol pencarian (U1, U5).
- Mampu menjalankan langkah pencarian dasar pada aplikasi mobile sehari-hari.
- Sering membandingkan jadwal dan harga tiket dengan aplikasi atau maskapai lain sebelum mengambil keputusan (U2, U3).

### Goals
- Menemukan jadwal penerbangan pulang-pergi yang sesuai dengan rute dan tanggal perjalanan.
- Memahami status dan hasil pencarian tanpa menunggu dalam ketidakpastian.
- Mengetahui secara cepat apakah perlu memeriksa data, mencoba kembali, mengganti tanggal/rute, atau menghubungi bantuan.

### Pain Points
- Proses *loading* lama tanpa kepastian apakah aplikasi masih memproses atau mengalami *error* (U1, U5).
- Tidak mengetahui penyebab hasil pencarian penerbangan tidak muncul (U1, U4, U5).
- Bingung menentukan langkah berikutnya ketika pencarian gagal atau tertunda.
- Berpotensi beralih ke aplikasi pemesanan tiket lain apabila proses pencarian terasa terlalu lama tanpa penjelasan (U1, U2).

---

## 4. Product Goals

Produk memiliki tujuan sebagai berikut:
1. Memastikan pengguna mengetahui data pencarian pulang-pergi yang wajib diisi sebelum proses pencarian dijalankan.
2. Menyajikan status pencarian penerbangan yang jelas, konsisten, dan informatif selama proses berlangsung (UX-01, UX-04).
3. Menyampaikan pesan kendala berbahasa sederhana yang menjelaskan penyebab hasil pencarian belum muncul (UX-02).
4. Menyediakan tindakan pemulihan yang praktis (*Coba Lagi*, *Ubah Pencarian*, periksa data/koneksi) tanpa menghilangkan data yang telah diisi pengguna (UX-03).
5. Mempertahankan kesederhanaan alur input pencarian yang sudah mudah diikuti pengguna (UX-05).
6. Meningkatkan transparansi syarat dan periode berlaku promo (UX-06) serta kejelasan akses bantuan *Customer Service* sebagai kebutuhan pendukung.

### Success Metrics

| Indikator | Target Awal (Hipotesis) |
| :--- | :--- |
| Pencarian PP dengan tanggal kembali kosong terdeteksi sebelum mengirim permintaan ke server | 100% |
| Pencarian yang berlangsung lama atau gagal menampilkan status dan pesan kendala yang jelas | 100% |
| Tingkat keberhasilan pengguna menyelesaikan pemulihan pencarian (*retry* / ubah pencarian) | Meningkat dibanding *baseline* |
| Tingkat pembatalan atau perpindahan pengguna akibat *loading* tanpa kepastian | Menurun dibanding *baseline* |
| Pemahaman pengguna terhadap status pencarian dan syarat promo pada *usability testing* | ≥ 80% skenario uji berhasil |

*Catatan: Seluruh target metrik di atas merupakan hipotesis awal karena riset pada Worksheet 5 bersifat kualitatif tanpa pengukuran kuantitatif baseline; target wajib divalidasi melalui pengujian produk.*

---

## 5. Functional Requirements

### FR-01: Formulir Pencarian Penerbangan Pulang-Pergi (PP) & Validasi Kelengkapan Data
Sistem harus menyediakan formulir pencarian penerbangan yang sederhana, mudah diperiksa, dan mencegah pengiriman data yang tidak lengkap (menjawab UX-05 dan Problem Statement WS2).

Data pencarian terdiri dari:
- Jenis perjalanan: Sekali Jalan (*One-Way*) atau Pulang-Pergi (*Round-Trip / PP*).
- Kota/bandara keberangkatan (*Asal*).
- Kota/bandara tujuan (*Tujuan*).
- Tanggal keberangkatan.
- Tanggal kepulangan (wajib apabila memilih Pulang-Pergi).
- Jumlah penumpang (Dewasa, Anak, Bayi).
- Kode atau pilihan promo (opsional).

Ketentuan:
- Pengguna dapat memeriksa ringkasan rute dan tanggal yang dipilih sebelum menekan **"Temukan Penerbangan"**.
- Apabila jenis perjalanan adalah **Pulang-Pergi (PP)** dan tanggal kembali belum diisi, sistem mencegah pengiriman pencarian, menyorot kolom tanggal kembali, dan menampilkan pesan panduan yang jelas.
- Sistem memvalidasi bahwa kota asal tidak sama dengan kota tujuan, tanggal keberangkatan tidak berada di masa lalu, dan tanggal kembali tidak lebih awal dari tanggal keberangkatan.

### FR-02: Indikator Status Pencarian Penerbangan & Umpan Balik Proses
Sistem harus menyediakan informasi status pencarian yang berubah secara eksplisit sesuai kondisi proses (menjawab UX-01 dan UX-04).

Status pencarian yang didukung:
- **Sedang Mencari:** Menampilkan indikator progres beserta keterangan proses yang sedang berlangsung (misalnya memeriksa ketersediaan jadwal rute dan tanggal pilihan).
- **Membutuhkan Waktu Lebih Lama (*Extended Wait*):** Apabila proses melebihi ambang waktu normal, sistem memperbarui pesan status untuk memberi kepastian bahwa pencarian masih diproses serta menyediakan opsi membatalkan atau mencoba ulang.
- **Pencarian Berhasil:** Menampilkan daftar pilihan penerbangan yang sesuai.
- **Jadwal Tidak Ditemukan (*Empty Result*):** Menjelaskan bahwa tidak ada jadwal penerbangan pada rute atau tanggal yang dipilih.
- **Terjadi Kendala (*Error / Timeout*):** Menjelaskan secara ringkas bahwa pencarian gagal diproses.

Ketentuan:
- Tampilan menunggu tidak boleh hanya menampilkan animasi *loading* statis tanpa keterangan status.
- Tombol **"Temukan Penerbangan"** dinonaktifkan selama proses pencarian berlangsung untuk mencegah pengiriman permintaan berulang.

### FR-03: Penjelasan Kendala & Arahan Tindakan Pemulihan
Sistem harus menjelaskan penyebab kendala dengan bahasa sederhana dan menyediakan tombol tindakan lanjutan yang relevan (menjawab UX-02 dan UX-03).

Ketentuan:
- Pesan kendala disesuaikan dengan kondisi yang dapat diketahui sistem: data belum lengkap, jadwal tidak tersedia pada tanggal pilihan, gangguan koneksi internet, batas waktu habis (*timeout*), atau gangguan layanan sementara.
- Pesan tidak boleh hanya menampilkan kode galat atau istilah teknis.
- Sistem menyediakan tombol tindakan lanjutan yang jelas, antara lain:
  - **Coba Lagi** (menjalankan ulang pencarian dengan data yang sama).
  - **Ubah Pencarian** (membuka kembali formulir untuk mengganti tanggal atau rute).
  - **Hubungi Bantuan / CS** (jika kendala berulang dan tidak dapat diselesaikan mandiri).
- Seluruh data pencarian yang telah dimasukkan pengguna (asal, tujuan, tanggal, penumpang, promo) wajib dipertahankan saat kembali mengubah pencarian.

### FR-04: Tampilan Hasil Pencarian Penerbangan Pulang-Pergi
Sistem harus menampilkan hasil pencarian penerbangan yang terstruktur dan ringkas agar pengguna mudah membandingkan jadwal dan harga.

Ketentuan:
- Menampilkan ringkasan pencarian aktif di bagian atas (rute, tanggal pergi–pulang, jumlah penumpang) beserta tombol cepat **Ubah**.
- Menampilkan daftar penerbangan keberangkatan dan kepulangan beserta jam terbang, durasi, harga, dan label promo apabila berlaku.
- Menyediakan pengurutan dasar (harga termurah, keberangkatan paling awal) tanpa menghilangkan konteks pencarian.

### FR-05: Transparansi Informasi Promo (Kebutuhan Pendukung — UX-06)
Sistem harus menyajikan informasi promo secara lengkap dan transparan agar pengguna memahami ketersediaan serta ketentuan promo (berdasarkan temuan U3).

Ketentuan:
- Setiap promo menampilkan judul, potongan/manfaat, periode berlaku (tanggal mulai–berakhir), rute yang berlaku, serta syarat dan ketentuan utama secara ringkas.
- Apabila pengguna memasukkan atau memilih promo yang tidak berlaku pada rute atau tanggal pencarian, sistem menjelaskan alasannya secara spesifik (misalnya tanggal di luar periode promo, kuota habis, atau rute tidak memenuhi syarat).

### FR-06: Akses Bantuan Customer Service & Informasi Respons (Kebutuhan Pendukung)
Sistem harus menyediakan akses bantuan yang mudah ditemukan ketika pengguna mengalami kendala yang tidak terselesaikan secara mandiri (berdasarkan temuan U2 dan Stakeholder Map WS3).

Ketentuan:
- Menyediakan akses ke Pusat Bantuan / *Customer Service* dari halaman kendala pencarian dan navigasi utama.
- Menampilkan panduan pemecahan masalah singkat sebelum pengguna memulai percakapan dengan CS.
- Menampilkan informasi estimasi waktu respons CS agar pengguna memiliki ekspektasi yang jelas saat menunggu jawaban.

### FR-07: Pengalih Tampilan (*Mobile App Frame* vs *Desktop Web*) & Fitur Pelengkap UX (v1.1)
Sistem harus menyediakan pengalaman utuh yang membedakan implementasi berbasis PRD + UX Skill melalui pengalih mode tampilan dan 5 fitur pelengkap yang memperkuat solusi riset U1–U5:

1. **View Mode Switcher (`Mobile App` / `Desktop Web`):** Secara default menampilkan bingkai *smartphone* Citilink Mobile (`420px`) agar karakter aplikasi mobile tetap terjaga di layar lebar, serta menyediakan opsi beralih ke tata letak *Desktop Web* multi-kolom.
2. **Live Step-by-Step Search Progress:** Menampilkan tahapan pencarian (*validasi rute/tanggal → ketersediaan jadwal → evaluasi promo*) serta hitung mundur saat memasuki status *Extended Wait*.
3. **Kalender Rentang PP Visual & Date Price Strip (±3 Hari):** Memudahkan pemilihan tanggal pergi–pulang di formulir dan pergeseran tanggal 1-klik di halaman hasil maupun *Empty State*.
4. **Searchable Airport Picker & Riwayat Pencarian Terakhir:** Mempercepat pengisian kota/bandara dan pengulangan rute favorit.
5. **Cek Kelayakan Promo Real-Time & Bandingkan Jadwal:** Memvalidasi syarat promo langsung di formulir sebelum mencari dan membandingkan hingga 3 jadwal berdampingan di halaman hasil.

### FR-08: Pembayaran Prototipe, Penerbitan & Unduh E-Tiket (v1.1)
Sistem harus memungkinkan pengguna melanjutkan jadwal yang dipilih ke tahap pemesanan, pembayaran simulasi (prototipe), penyimpanan riwayat di menu **Tiket Saya**, serta mengunduh E-Tiket secara lokal.

Ketentuan:
- Menyediakan formulir data penumpang utama (`Nama Lengkap`, `Email`, `Nomor HP`, `NIK/KTM/Paspor`) beserta validasi inline dan tombol isi contoh cepat.
- Menyediakan pilihan metode pembayaran prototipe (QRIS, Virtual Account, E-Wallet) dan rincian biaya yang memperhitungkan potongan promo.
- Menerbitkan **E-Tiket Resmi (Prototipe)** dengan Kode Booking PNR, Nomor E-Tiket, QR Code deterministik, dan tombol **Unduh E-Tiket (PNG)** serta **Cetak / Simpan PDF**.

---

## 6. Non-Functional Requirements

### NFR-01: Performance & Perceived Responsiveness
- Validasi kelengkapan data formulir pencarian harus berjalan secara instan di sisi klien sebelum panggilan jaringan dikirim.
- Umpan balik visual setelah menekan **"Temukan Penerbangan"** harus muncul segera tanpa jeda yang membingungkan.
- Sistem harus mendeteksi pencarian yang berlangsung terlalu lama (*extended wait* dan *timeout*) dan memperbarui informasi status secara otomatis.

### NFR-02: Usability
- Alur pengisian rute dan tanggal harus tetap sederhana sesuai kebiasaan pengguna (UX-05).
- Pesan status, pesan kesalahan, dan label tombol wajib menggunakan bahasa Indonesia yang sederhana, langsung, dan mudah dipahami.
- Data yang telah diisi pengguna tidak boleh hilang akibat kesalahan validasi atau kegagalan pencarian.

### NFR-03: Responsive
- Aplikasi dirancang dengan pendekatan *mobile-first* untuk perangkat smartphone, serta tetap dapat digunakan dengan baik pada tablet dan desktop apabila diakses melalui web responsif.
- Tata letak formulir, pemilih tanggal, dan kartu hasil harus menyesuaikan ukuran layar tanpa *horizontal overflow*.

### NFR-04: Reliability & State Consistency
- Status pencarian yang ditampilkan pada antarmuka harus selalu selaras dengan kondisi proses aktual.
- Kegagalan jaringan atau *timeout* harus ditangani secara terkendali tanpa membuat aplikasi macet (*freeze*) atau menampilkan layar kosong.
- Data pencarian terakhir dalam sesi aktif harus dipertahankan secara konsisten antarhalaman.

### NFR-05: Accessibility & Security
- Status pencarian dan pesan kendala tidak boleh hanya dibedakan melalui warna; setiap status wajib disertai teks dan ikon yang jelas.
- Input pencarian harus divalidasi untuk mencegah pengiriman parameter tidak valid ke layanan pencarian.

---

## 7. Business Rules

1. Pencarian penerbangan **Sekali Jalan** mewajibkan kota asal, kota tujuan, tanggal keberangkatan, dan minimal satu penumpang dewasa.
2. Pencarian penerbangan **Pulang-Pergi (PP)** mewajibkan seluruh syarat Sekali Jalan ditambah **tanggal kembali**.
3. Kota asal dan kota tujuan tidak boleh sama.
4. Tanggal keberangkatan tidak boleh lebih awal dari tanggal hari ini (zona waktu lokal perangkat).
5. Tanggal kembali pada perjalanan PP tidak boleh lebih awal dari tanggal keberangkatan.
6. Sistem tidak diperkenankan memulai proses *loading* pencarian apabila validasi kelengkapan data pada formulir belum terpenuhi.
7. Permintaan pencarian yang melebihi batas waktu normal (*extended wait*) harus menampilkan pembaruan status; apabila melewati batas *timeout*, pencarian dihentikan secara terkendali dan menampilkan pesan kendala beserta tombol **Coba Lagi** dan **Ubah Pencarian**.
8. Promo hanya diterapkan apabila memenuhi seluruh syarat (periode tanggal, rute, dan ketersediaan kuota); jika tidak memenuhi syarat, sistem tetap menampilkan hasil penerbangan reguler disertai penjelasan mengapa promo tidak diterapkan.
9. Satu klik pada tombol **"Temukan Penerbangan"** hanya boleh memicu satu permintaan pencarian aktif pada satu waktu.

---

## 8. User Stories

*(Diselaraskan langsung dengan User Stories pada Worksheet 8)*

### US-01: Melihat Status Pencarian Secara Jelas
Sebagai pengguna Citilink Mobile, saya ingin melihat status pencarian tiket secara jelas agar saya mengetahui apakah aplikasi masih mencari penerbangan, telah selesai, atau sedang mengalami kendala.

### US-02: Memahami Penyebab Hasil Tidak Muncul
Sebagai pengguna Citilink Mobile, saya ingin mendapatkan penjelasan ketika hasil pencarian tidak muncul agar saya memahami kondisi yang terjadi tanpa harus menebak-nebak penyebabnya.

### US-03: Mendapatkan Arahan Tindakan Pemulihan
Sebagai pengguna Citilink Mobile, saya ingin mendapatkan arahan tindakan ketika pencarian mengalami kendala agar saya mengetahui apa yang harus dilakukan untuk melanjutkan pencarian tiket.

### US-04: Memperoleh Umpan Balik Selama Menunggu
Sebagai pengguna Citilink Mobile, saya ingin mendapatkan informasi selama proses pencarian berlangsung agar saya merasa yakin bahwa pencarian sedang diproses dan tidak menunggu tanpa kepastian.

### US-05: Memeriksa Kembali Data Pencarian Sebelum Mencari
Sebagai pengguna Citilink Mobile, saya ingin memeriksa kembali kota asal, kota tujuan, tanggal keberangkatan, dan tanggal kepulangan sebelum mencari penerbangan agar saya dapat memastikan informasi perjalanan sudah sesuai dan lengkap.

### US-06: Melihat Syarat dan Periode Berlaku Promo
Sebagai pengguna Citilink Mobile, saya ingin melihat syarat, rute, dan periode berlaku promo dengan jelas agar saya dapat mengetahui apakah promo tersebut sesuai dengan perjalanan yang saya rencanakan.

### US-07: Mengakses Bantuan Customer Service dengan Ekspektasi Jelas
Sebagai pengguna Citilink Mobile, saya ingin mengakses bantuan *Customer Service* disertai informasi estimasi waktu respons apabila kendala tidak dapat saya selesaikan sendiri agar saya mengetahui berapa lama perlu menunggu bantuan.

---

## 9. Scope

### In Scope
- Formulir pencarian penerbangan Sekali Jalan dan Pulang-Pergi (PP) dengan validasi proaktif kelengkapan data (termasuk tanggal kembali PP).
- Pengalih mode tampilan **Mobile App Frame** (default) dan **Desktop Web** (*View Mode Switcher*).
- Fitur pelengkap UX v1.1: *Live Step-by-Step Search Progress*, Kalender Rentang PP & *Date Price Strip* ±3 hari, *Searchable Airport Picker* & Riwayat Pencarian Terakhir, Cek Kelayakan Promo *Real-Time*, dan Bandingkan Jadwal (maks. 3 penerbangan).
- Ringkasan verifikasi rute dan tanggal sebelum pencarian dijalankan.
- Indikator status pencarian dinamis (*Sedang Mencari*, *Waktu Tunggu Lebih Lama*, *Berhasil*, *Tidak Ditemukan*, *Terjadi Kendala/Timeout*).
- Pesan kendala berbahasa sederhana beserta tombol tindakan pemulihan (**Coba Lagi**, **Ubah Pencarian**, **Hubungi Bantuan**) dengan mempertahankan input pengguna.
- Tampilan hasil pencarian penerbangan PP yang ringkas beserta pengurutan dasar.
- Halaman/panel detail informasi promo yang menampilkan syarat, ketentuan, periode berlaku, dan status kelayakan promo.
- Panel akses bantuan *Customer Service* beserta panduan mandiri singkat dan informasi estimasi waktu respons.
- Alur pemesanan, **pembayaran simulasi (prototipe)**, tab **Tiket Saya**, serta **unduh E-Tiket (PNG)** dan **cetak/simpan PDF** (ditambahkan pada v1.1).
- Tampilan responsif (*mobile-first*, mendukung tablet dan desktop).

### Out of Scope
- Integrasi *payment gateway* uang nyata/produksi dan koneksi sistem reservasi maskapai (GDS/NDC) *real-time*.
- Perbaikan autentikasi *Login with Google* dan formulir pendaftaran akun baru (teridentifikasi pada Worksheet 1 sebagai masalah terpisah di luar *Design Challenge* terpilih).
- Fitur *check-in online*, pemilihan kursi pesawat, penambahan bagasi berbayar, dan manajemen *loyalty point*.
- Sistem *live chat backend* operasional penuh untuk agen *Customer Service* (hanya antarmuka akses bantuan, panduan mandiri, simulasi percakapan, dan indikator estimasi waktu respons).

---

## 10. Assumptions & Dependencies

### Assumptions
- Pengguna menggunakan perangkat smartphone atau peramban web modern dengan koneksi internet.
- Fokus perbaikan merujuk pada skenario pencarian penerbangan pulang-pergi (PP) yang menjadi prioritas utama pada Worksheet 2, 6, 7, dan 8.
- Pada tahap pengembangan prototipe/eksperimen, data jadwal penerbangan, promo, serta simulasi kondisi *loading* lama, jadwal kosong, dan kegagalan jaringan dapat disediakan melalui layanan *mock* / API terstruktur agar seluruh skenario UX dapat diuji secara menyeluruh.

### Dependencies
- Layanan data jadwal penerbangan (atau *mock service* yang mendukung simulasi status normal, lambat, kosong, dan *error*).
- Layanan data promo beserta metadata syarat, rute, dan periode berlaku.
- Konfigurasi ambang waktu (*threshold*) untuk status *extended wait* dan *timeout*.
- Informasi status operasional dan estimasi waktu respons layanan *Customer Service*.

---

## 11. Expected Deliverables

Implementasi fitur harus menghasilkan:
1. Halaman Beranda & Formulir Pencarian Penerbangan PP dengan validasi proaktif dan ringkasan verifikasi.
2. Tampilan Status Pencarian Dinamis (*Loading*, *Extended Wait*, dan *Timeout*).
3. Halaman Hasil Pencarian Penerbangan PP beserta state *Jadwal Tidak Ditemukan* dan *Terjadi Kendala* dengan tombol pemulihan.
4. Halaman/Panel Daftar dan Detail Promo beserta penjelasan kelayakan promo.
5. Halaman/Panel Bantuan & *Customer Service* dengan panduan mandiri dan estimasi waktu respons.
6. Mekanisme penyimpanan sementara (*state persistence*) input pencarian dalam sesi aktif.

---

## 12. Product Acceptance Criteria

Fitur dinyatakan memenuhi kebutuhan produk apabila:
1. Pengguna tidak dapat memulai proses *loading* pencarian PP apabila tanggal kembali belum diisi, dan langsung memperoleh petunjuk jelas pada kolom terkait.
2. Selama proses pencarian berlangsung, sistem menampilkan status pencarian yang informatif dan mencegah klik ganda pada tombol **"Temukan Penerbangan"**.
3. Apabila pencarian berlangsung melebihi ambang waktu normal, sistem memperbarui teks status agar pengguna mengetahui proses masih berjalan dan menyediakan opsi tindakan.
4. Apabila hasil tidak ditemukan atau terjadi kendala/*timeout*, sistem menampilkan penjelasan penyebab berbahasa sederhana beserta tombol **Coba Lagi** dan **Ubah Pencarian**.
5. Seluruh data pencarian yang telah diisi pengguna tetap terjaga saat pengguna memilih **Ubah Pencarian** atau **Coba Lagi**.
6. Informasi promo menampilkan syarat, ketentuan, dan periode berlaku secara jelas, termasuk alasan apabila promo tidak dapat diterapkan pada pencarian.
7. Akses bantuan *Customer Service* mudah ditemukan dan menampilkan informasi estimasi waktu respons.
8. Seluruh alur utama dapat digunakan dengan baik pada layar mobile, tablet, maupun desktop tanpa *horizontal overflow*.

---

*End of PRD v1.0*
