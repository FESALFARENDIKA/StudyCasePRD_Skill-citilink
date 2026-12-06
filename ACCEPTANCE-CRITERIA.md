# ACCEPTANCE CRITERIA

**Project:** Peningkatan Pencarian Penerbangan Pulang-Pergi (PP) — Citilink Mobile  
**Version:** 1.1  
**Status:** Updated (v1.1)  
**References:** `README.md` (PRD) v1.1, `UX-SPEC.md` v1.1, `DESIGN-SYSTEM.md` v1.1, `INTERACTION-SPEC.md` v1.1

---

## 1. Purpose
Dokumen ini mendefinisikan kriteria penerimaan untuk fitur Peningkatan Pencarian Penerbangan Pulang-Pergi (PP) pada Citilink Mobile. Tujuannya adalah memastikan bahwa implementasi:
- Memenuhi kebutuhan pengguna (UX-01 s.d. UX-06) yang dirumuskan dari Worksheet 1–8 dalam `PRD.md`.
- Mengimplementasikan alur dan struktur halaman sesuai `UX-SPEC.md`.
- Menggunakan token warna, tipografi, dan komponen sesuai `DESIGN-SYSTEM.md`.
- Memiliki validasi, status pencarian, dan mekanisme pemulihan sesuai `INTERACTION-SPEC.md`.
- Berfungsi secara konsisten dan dapat diuji secara terukur.

---

## 2. Acceptance Criteria Convention
Setiap kriteria memuat:
- **ID:** Identitas unik kriteria (`AC-001` dst.).
- **Requirement:** Skenario *Given–When–Then*.
- **Priority:** Tingkat kepentingan (`Must Have`, `Should Have`, `Could Have`).
- **Verification:** Metode verifikasi (*Manual Test*, *Automated Test*, *Visual Inspection*, *Integration Test*).

| Priority | Description |
| :--- | :--- |
| Must Have | Wajib terpenuhi agar fitur dapat diterima |
| Should Have | Penting, tetapi tidak menghalangi fungsi utama |
| Could Have | Peningkatan kualitas apabila waktu memungkinkan |

---

## 3. Functional Acceptance Criteria — Pencarian Penerbangan PP & Validasi

### AC-001 — Pencarian Penerbangan Pulang-Pergi (PP) Valid
**Priority:** Must Have  
**Verification:** Manual Test, Automated Test

*Given* pengguna berada pada halaman Beranda & Pencarian (`PAGE-01`) dengan mode **Pulang-Pergi**,  
*When* pengguna mengisi kota asal, kota tujuan yang berbeda, tanggal berangkat (≥ hari ini), tanggal kembali (≥ tanggal berangkat), dan minimal 1 penumpang dewasa lalu menekan **"Temukan Penerbangan"**,  
*Then* sistem harus:
- Menjalankan validasi dan meloloskan pencarian.
- Menonaktifkan tombol **"Temukan Penerbangan"** selama proses berjalan.
- Menampilkan halaman status pencarian (`PAGE-02`) dan memuat hasil penerbangan PP (`PAGE-03`) saat respons diterima.

### AC-002 — Pencegahan Pencarian PP Saat Tanggal Kembali Kosong *(Masalah Inti WS2)*
**Priority:** Must Have  
**Verification:** Manual Test, Automated Test

*Given* pengguna memilih jenis perjalanan **Pulang-Pergi (PP)** pada `PAGE-01`, telah mengisi asal, tujuan, dan tanggal keberangkatan, tetapi **belum mengisi tanggal kembali**,  
*When* pengguna menekan tombol **"Temukan Penerbangan"**,  
*Then* sistem harus:
- Menolak pengiriman permintaan pencarian (tidak masuk ke layar *loading*).
- Menyorot kolom **Tanggal Kepulangan** dengan gaya *invalid*.
- Menampilkan pesan panduan berbahasa sederhana tepat di bawah kolom terkait.
- Mempertahankan seluruh data lain yang telah diisi pengguna.

### AC-003 — Validasi Kota Asal dan Tujuan Sama
**Priority:** Must Have  
**Verification:** Automated Test, Manual Test

*Given* pengguna berada pada formulir pencarian (`PAGE-01`),  
*When* pengguna memilih kota tujuan yang sama dengan kota asal lalu menekan **"Temukan Penerbangan"**,  
*Then* sistem harus menahan pencarian dan menampilkan pesan bahwa kota tujuan harus berbeda dari kota asal.

### AC-004 — Validasi Tanggal Berangkat di Masa Lalu & Tanggal Kembali Lebih Awal
**Priority:** Must Have  
**Verification:** Automated Test, Manual Test

*Given* pengguna memilih tanggal pada formulir pencarian PP,  
*When* tanggal berangkat berada sebelum hari ini atau tanggal kembali lebih awal dari tanggal berangkat,  
*Then* sistem harus mencegah pemilihan tanggal tidak valid pada *date picker* serta menolak pengiriman dengan pesan panduan yang jelas.

### AC-005 — Ringkasan Verifikasi Data Sebelum Pencarian (UX-05)
**Priority:** Should Have  
**Verification:** Manual Test, Visual Inspection

*Given* pengguna telah mengisi rute dan tanggal pada `PAGE-01`,  
*When* pengguna melihat bagian sebelum tombol **"Temukan Penerbangan"**,  
*Then* sistem menampilkan ringkasan singkat rute, tanggal pergi–pulang, dan jumlah penumpang agar pengguna mudah memeriksa kembali data sebelum mencari.

### AC-006 — Tukar Rute (*Swap*) Asal dan Tujuan
**Priority:** Should Have  
**Verification:** Manual Test, Automated Test

*Given* pengguna telah mengisi kota asal dan kota tujuan,  
*When* pengguna menekan tombol tukar rute (*swap*),  
*Then* nilai kota asal dan kota tujuan bertukar secara instan tanpa menghapus tanggal maupun jumlah penumpang.

---

## 4. Status Pencarian & Umpan Balik Menunggu (UX-01 & UX-04)

### AC-007 — Indikator Status Pencarian Informatif (`Searching`)
**Priority:** Must Have  
**Verification:** Manual Test, Visual Inspection

*Given* pengguna telah mengirimkan pencarian yang valid,  
*When* sistem sedang memuat jadwal penerbangan (`0 – 5 detik`),  
*Then* sistem harus menampilkan:
- Ringkasan konteks pencarian aktif (rute, tanggal, penumpang).
- Indikator progres visual beserta teks status yang menjelaskan proses pencarian (bukan hanya animasi *loading* tanpa keterangan).
- Tombol **Batalkan Pencarian** yang berfungsi.

### AC-008 — Pembaruan Status Waktu Tunggu Lebih Lama (`ExtendedWait`)
**Priority:** Must Have  
**Verification:** Automated Test, Integration Test

*Given* proses pencarian sedang berjalan,  
*When* durasi pencarian melewati ambang waktu normal (`> 5 detik`) sebelum mencapai *timeout*,  
*Then* sistem harus memperbarui indikator dan teks status secara otomatis untuk menjelaskan bahwa pencarian membutuhkan waktu lebih lama dari biasanya dan masih diproses.

### AC-009 — Penghentian Terkendali Saat Batas Waktu Habis (`Timeout`)
**Priority:** Must Have  
**Verification:** Automated Test, Integration Test

*Given* proses pencarian sedang berada pada status `ExtendedWait`,  
*When* durasi mencapai batas *timeout* (`≥ 15 detik`),  
*Then* sistem harus menghentikan *loading* secara terkendali dan menampilkan panel status *Timeout* beserta penjelasan non-teknis serta tombol **Coba Lagi** dan **Ubah Pencarian**.

### AC-010 — Pembatalan Pencarian oleh Pengguna
**Priority:** Must Have  
**Verification:** Manual Test, Integration Test

*Given* pengguna berada pada halaman proses pencarian (`PAGE-02`),  
*When* pengguna menekan tombol **Batalkan Pencarian**,  
*Then* permintaan aktif dibatalkan dan pengguna kembali ke `PAGE-01` dengan seluruh data input tetap utuh.

### AC-011 — Pencegahan Klik Ganda (*Duplicate Submission*)
**Priority:** Must Have  
**Verification:** Automated Test, Manual Test

*Given* pengguna menekan tombol **"Temukan Penerbangan"** dengan data valid,  
*When* pengguna menekan tombol tersebut berulang kali selama proses pencarian aktif,  
*Then* sistem hanya menjalankan satu permintaan pencarian dan mengabaikan klik tambahan hingga proses selesai atau dibatalkan.

---

## 5. Penjelasan Kendala & Pemulihan (UX-02 & UX-03 — *Moment of Truth*)

### AC-012 — Pesan Kendala Non-Teknis Saat Gagal Memuat (`Error`)
**Priority:** Must Have  
**Verification:** Manual Test, Integration Test

*Given* terjadi gangguan koneksi internet atau galat layanan saat pencarian berlangsung,  
*When* sistem beralih ke `Error State` pada `PAGE-03`,  
*Then* sistem harus menampilkan penjelasan penyebab dalam bahasa Indonesia sederhana (tanpa kode galat mentah seperti `500` atau `ERR_CONNECTION_REFUSED`) dan saran langkah singkat.

### AC-013 — Tampilan Jadwal Tidak Ditemukan (`Empty`)
**Priority:** Must Have  
**Verification:** Manual Test, Automated Test

*Given* pencarian berhasil diproses oleh server,  
*When* tidak terdapat jadwal penerbangan untuk rute dan tanggal pilihan,  
*Then* sistem menampilkan pesan bahwa jadwal tidak ditemukan pada rute/tanggal tersebut disertai tombol **Ubah Pencarian** dan **Coba Lagi**.

### AC-014 — Tindakan Pemulihan **Coba Lagi**
**Priority:** Must Have  
**Verification:** Manual Test, Integration Test

*Given* pengguna berada pada kondisi `Error`, `Timeout`, atau `Empty`,  
*When* pengguna menekan tombol **Coba Lagi**,  
*Then* sistem mengirim ulang permintaan pencarian dengan parameter yang sama dan menampilkan kembali halaman status pencarian (`PAGE-02`).

### AC-015 — Tindakan Pemulihan **Ubah Pencarian** dengan Mempertahankan Data
**Priority:** Must Have  
**Verification:** Manual Test, Automated Test

*Given* pengguna berada pada halaman hasil, *empty state*, atau *error/timeout state* (`PAGE-03`),  
*When* pengguna menekan tombol **Ubah Pencarian**,  
*Then* sistem membuka `PAGE-01` dengan seluruh data input sebelumnya (asal, tujuan, jenis perjalanan, tanggal pergi–pulang, penumpang, promo) tetap terisi lengkap.

---

## 6. Hasil Pencarian Penerbangan PP

### AC-016 — Menampilkan Daftar Penerbangan Berangkat & Pulang
**Priority:** Must Have  
**Verification:** Manual Test, Visual Inspection

*Given* pencarian PP berhasil menemukan jadwal penerbangan,  
*When* `PAGE-03` ditampilkan,  
*Then* pengguna dapat melihat daftar jadwal keberangkatan dan kepulangan secara terstruktur (jam berangkat–tiba, durasi, harga) beserta ringkasan pencarian aktif di bagian atas.

### AC-017 — Pengurutan Hasil Penerbangan
**Priority:** Should Have  
**Verification:** Manual Test, Automated Test

*Given* daftar hasil penerbangan sedang ditampilkan pada `PAGE-03`,  
*When* pengguna memilih opsi pengurutan (*Harga Termurah*, *Berangkat Paling Awal*, atau *Durasi Tersingkat*),  
*Then* daftar penerbangan terurut sesuai kriteria yang dipilih tanpa menghilangkan parameter pencarian aktif.

---

## 7. Transparansi Promo & Akses Bantuan *(Kebutuhan Pendukung)*

### AC-018 — Detail Syarat dan Periode Berlaku Promo (UX-06)
**Priority:** Should Have  
**Verification:** Manual Test, Visual Inspection

*Given* pengguna membuka halaman Promo (`PAGE-04`) atau memilih promo dari formulir,  
*When* pengguna membuka detail salah satu promo,  
*Then* sistem menampilkan kode promo, besaran potongan, periode pemesanan, periode terbang, rute berlaku, dan syarat ketentuan secara jelas tanpa mengarah ke halaman terblokir.

### AC-019 — Penjelasan Promo Tidak Memenuhi Syarat pada Pencarian
**Priority:** Should Have  
**Verification:** Manual Test, Automated Test

*Given* pengguna memasukkan kode promo yang tidak sesuai tanggal, rute, atau telah kedaluwarsa,  
*When* hasil pencarian ditampilkan pada `PAGE-03`,  
*Then* sistem tetap menampilkan daftar jadwal reguler disertai banner penjelasan spesifik mengapa promo tersebut tidak dapat diterapkan.

### AC-020 — Akses Bantuan Customer Service & Estimasi Waktu Respons
**Priority:** Should Have  
**Verification:** Manual Test, Visual Inspection

*Given* pengguna membuka halaman Bantuan (`PAGE-05`) dari navigasi utama atau dari tombol **Hubungi Bantuan** pada halaman kendala,  
*When* halaman ditampilkan,  
*Then* sistem menampilkan panduan pemecahan masalah singkat, status operasional CS, estimasi waktu respons CS, serta ringkasan konteks pencarian terakhir jika diakses dari halaman kendala.

---

## 8. User Experience & Design System Criteria

### AC-021 — Konsistensi Navigasi
**Priority:** Must Have  
**Verification:** Manual Test, Visual Inspection

*Given* pengguna berada pada halaman mana pun,  
*When* pengguna menekan item navigasi utama (*Cari Tiket*, *Promo*, *Bantuan*),  
*Then* halaman terkait terbuka dengan indikator menu aktif yang jelas dan tidak ada tautan mati.

### AC-022 — Konsistensi Warna, Tipografi, dan Komponen
**Priority:** Must Have  
**Verification:** Visual Inspection

Seluruh warna, tipografi (`Inter`), *spacing* kelipatan 4px, tombol, kartu, *badge*, dan panel kendala harus mengikuti token pada `DESIGN-SYSTEM.md`.

### AC-023 — Status Tidak Hanya Mengandalkan Warna
**Priority:** Must Have  
**Verification:** Visual Inspection, Accessibility Test

Setiap status pencarian (`Searching`, `ExtendedWait`, `Success`, `Empty`, `Error`, `Timeout`) dan status validasi formulir wajib menampilkan kombinasi warna, ikon, dan teks yang jelas.

### AC-024 — Tata Letak Responsif (Mobile, Tablet, Desktop)
**Priority:** Must Have  
**Verification:** Manual Test, Visual Inspection

*Given* aplikasi dibuka pada ukuran layar mobile (`< 640px`), tablet (`640–1023px`), dan desktop (`≥ 1024px`),  
*When* setiap halaman ditampilkan,  
*Then* tata letak menyesuaikan ukuran layar, tidak terdapat *horizontal overflow*, tombol utama tetap mudah ditekan, dan teks tetap terbaca.

---

## 9. Non-Functional & Edge Case Acceptance Criteria

### AC-025 — Kinerja Validasi & Responsivitas Antarmuka
**Priority:** Should Have  
**Verification:** Performance Test, Manual Test

Validasi formulir pencarian berjalan instan di sisi klien (`< 200 ms`), dan perubahan status visual setelah menekan **"Temukan Penerbangan"** muncul tanpa jeda yang membingungkan.

### AC-026 — Aksesibilitas Dasar & `aria-live`
**Priority:** Should Have  
**Verification:** Accessibility Test, Manual Test

Seluruh field memiliki `<label>`, kontrol dapat diakses via keyboard dengan indikator fokus terlihat, serta perubahan status pencarian diumumkan melalui atribut `aria-live`.

### AC-027 — Edge Case: Koneksi Terputus Tiba-Tiba Saat Mencari
**Priority:** Must Have  
**Verification:** Integration Test, Manual Test

*Given* pencarian sedang berada pada status `Searching`,  
*When* koneksi perangkat terputus (*offline*),  
*Then* sistem berhenti menunggu, menampilkan pesan gangguan koneksi berbahasa sederhana, mempertahankan data input, dan menyediakan tombol **Coba Lagi**.

### AC-028 — Edge Case: Berpindah Mode PP ke Sekali Jalan lalu Kembali ke PP
**Priority:** Must Have  
**Verification:** Automated Test, Manual Test

*Given* pengguna mengisi tanggal berangkat lalu berpindah dari mode **Pulang-Pergi** ke **Sekali Jalan** dan kembali ke **Pulang-Pergi**,  
*When* pengguna menekan **"Temukan Penerbangan"** tanpa mengisi tanggal kembali,  
*Then* validasi wajib tanggal kembali tetap aktif dan mencegah *loading* tanpa data lengkap.

### AC-029 — Edge Case: Muat Ulang Halaman Saat Sesi Pencarian Aktif
**Priority:** Should Have  
**Verification:** Manual Test

*Given* pengguna telah mengisi formulir pencarian pada sesi aktif,  
*When* halaman dimuat ulang (*refresh*),  
*Then* data pencarian terakhir dalam sesi (disimpan pada *session storage* atau state persisten sesi) dapat dipulihkan dengan aman atau formulir kembali ke kondisi *default* yang bersih tanpa *crash*.

---

## 10. Release Acceptance

Aplikasi dinyatakan memenuhi versi 1.0 apabila:
1. Seluruh kriteria **Must Have** (`AC-001` s.d. `AC-016`, `AC-021` s.d. `AC-024`, `AC-027`, `AC-028`) telah lulus pengujian.
2. Tidak terdapat bug kritis yang menyebabkan *loading* tak berujung saat tanggal kembali PP kosong atau saat terjadi gangguan jaringan.
3. Seluruh status pencarian dan pesan kendala menggunakan bahasa Indonesia sederhana dan sesuai `INTERACTION-SPEC.md`.
4. Data input pengguna selalu dipertahankan pada alur pemulihan (**Ubah Pencarian** dan **Coba Lagi**).
5. Tampilan responsif dan konsisten dengan `DESIGN-SYSTEM.md`.
6. Kriteria **Should Have** yang belum terpenuhi dicatat secara transparan sebagai pekerjaan lanjutan dan tidak diklaim selesai.

---

## 11. Test Execution Report

Setiap kriteria wajib memiliki catatan hasil pengujian menggunakan format berikut:

| Field | Description |
| :--- | :--- |
| Criteria ID | ID kriteria penerimaan (mis. `AC-001`) |
| Test Status | `Pass`, `Fail`, `Blocked`, atau `Not Tested` |
| Test Evidence | Tangkapan layar (*screenshot*), log, atau keluaran skrip uji |
| Bug Reference | Nomor/identitas bug apabila ditemukan kegagalan |
| Notes | Catatan tambahan penguji |

**Keterangan Status:**
- **Pass:** Kriteria terpenuhi dengan bukti pengujian.
- **Fail:** Kriteria belum terpenuhi.
- **Blocked:** Pengujian terhambat oleh dependensi.
- **Not Tested:** Pengujian belum dilaksanakan.

---

## 12. Acceptance Criteria Fitur Pelengkap & E-Tiket (v1.1)

### AC-030 — Pengalih Mode Tampilan (`Mobile App` & `Desktop Web`)
**Priority:** Must Have · **Verification:** Manual Test, Visual Inspection  
*Given* aplikasi dibuka pada layar desktop/tablet, *When* pengguna memilih `Mobile App` atau `Desktop Web`, *Then* tata letak beralih antara bingkai smartphone `420px` dan tata letak desktop multi-kolom tanpa kehilangan state aktif.

### AC-031 — Live Step-by-Step Search Progress & Countdown Extended Wait
**Priority:** Should Have · **Verification:** Manual Test, Visual Inspection  
*Given* pencarian sedang berjalan, *When* durasi melewati ambang `ExtendedWait`, *Then* tahapan proses terlihat jelas dan sisa waktu tunggu menuju *timeout* ditampilkan.

### AC-032 — Kalender Rentang PP & Date Price Strip (±3 Hari)
**Priority:** Should Have · **Verification:** Automated Test, Manual Test  
*Given* pengguna memilih tanggal atau menggeser tanggal di `DatePriceStrip`, *When* mode PP aktif, *Then* `returnDate` selalu terjaga `>= departureDate` dan pencarian langsung diperbarui.

### AC-033 — Searchable Airport Picker & Riwayat Pencarian Terakhir
**Priority:** Should Have · **Verification:** Manual Test  
*Given* pengguna membuka pemilih bandara atau menekan chip riwayat pencarian, *When* kota dipilih, *Then* asal dan tujuan terisi valid tanpa duplikasi rute yang sama.

### AC-034 — Cek Kelayakan Promo Real-Time di Formulir
**Priority:** Should Have · **Verification:** Automated Test, Manual Test  
*Given* pengguna mengisi kode promo di formulir, *When* promo berlaku atau tidak memenuhi syarat rute/tanggal, *Then* status dan alasan spesifik tampil seketika sebelum tombol cari ditekan.

### AC-035 — Bandingkan Jadwal Penerbangan (2–3 Jadwal)
**Priority:** Should Have · **Verification:** Manual Test  
*Given* pengguna menandai 2 atau 3 jadwal pada daftar hasil, *When* menekan tombol **Bandingkan**, *Then* modal perbandingan menampilkan perbandingan harga, durasi, bagasi, dan tombol pilih jadwal.

### AC-036 — Pembayaran Prototipe, Tiket Saya & Unduh E-Tiket (PNG/PDF)
**Priority:** Must Have · **Verification:** Automated Test, Manual Test  
*Given* pengguna menyelesaikan jadwal dan mengisi data penumpang valid pada `CheckoutPage`, *When* menekan **Bayar Sekarang**, *Then* sistem menerbitkan `BookedTicket` dengan PNR, menyimpannya ke tab **Tiket Saya**, serta menyediakan unduhan PNG (`E-Tiket-Citilink-<PNR>.png`) dan cetak PDF.

---

*End of ACCEPTANCE-CRITERIA v1.1*
