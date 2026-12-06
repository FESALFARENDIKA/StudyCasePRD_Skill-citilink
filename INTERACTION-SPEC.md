# INTERACTION SPECIFICATION

**Project:** Peningkatan Pencarian Penerbangan Pulang-Pergi (PP) — Citilink Mobile  
**Version:** 1.1  
**Status:** Updated (v1.1)  
**References:** `README.md` (PRD) v1.1, `UX-SPEC.md` v1.1, `DESIGN-SYSTEM.md` v1.1

---

## 1. Interaction Overview

### 1.1 Objective
Mendefinisikan seluruh perilaku interaksi pengguna dan respons sistem pada fitur Pencarian Penerbangan Pulang-Pergi (PP) Citilink Mobile agar implementasi memiliki perilaku yang konsisten, dapat diprediksi, dan menghilangkan ketidakpastian selama proses pencarian berlangsung.

### 1.2 Interaction Principles
- **Immediate Feedback:** Setiap aksi pengguna (memilih mode PP, menukar rute, menekan *"Temukan Penerbangan"*, membatalkan pencarian) langsung memperoleh respons visual.
- **Proactive Error Prevention:** Validasi kelengkapan data berjalan sebelum permintaan pencarian dikirim ke server.
- **Transparent Progress:** Status proses pencarian diperbarui secara eksplisit apabila durasi melebihi ambang normal.
- **User Control & Recovery:** Pengguna selalu dapat membatalkan pencarian yang lambat, mencoba ulang, atau mengubah pencarian tanpa kehilangan data.
- **State Preservation:** Data input pencarian dipertahankan secara konsisten di seluruh alur.

---

## 2. Global Interaction Behavior

### 2.1 Navigation

| Action | Expected Behavior |
| :--- | :--- |
| Klik **Cari Tiket** | Membuka Halaman Beranda & Formulir Pencarian (`PAGE-01`) dengan mempertahankan input terakhir pada sesi aktif |
| Klik **Promo** | Membuka Halaman Daftar & Detail Promo (`PAGE-04`) |
| Klik **Bantuan** | Membuka Halaman Pusat Bantuan & Customer Service (`PAGE-05`) |
| Klik **Kembali** / **Ubah Pencarian** | Kembali ke formulir pencarian (`PAGE-01`) tanpa menghapus kota asal, tujuan, tanggal, penumpang, maupun promo |

Aturan:
- Menu navigasi aktif wajib menampilkan indikator visual.
- Navigasi tidak boleh mengarah ke halaman kosong atau halaman terblokir.

### 2.2 Global Loading & Search Time Thresholds
Untuk mengatasi masalah inti *loading* lama tanpa kepastian (UX-01, UX-04):
- **Fase 1 — Normal Loading (`0 – 5 detik`):** Menampilkan indikator progres, *skeleton* kartu jadwal, dan teks status *"Sedang mencari jadwal penerbangan tersedia untuk rute [Asal] – [Tujuan]..."*.
- **Fase 2 — Extended Wait (`> 5 detik` hingga sebelum *timeout*):** Memperbarui banner status menjadi warna *Warning* dengan ikon jam dan teks: *"Pencarian membutuhkan waktu lebih lama dari biasanya. Sistem masih memproses permintaan Anda. Anda dapat menunggu atau membatalkan pencarian."*
- **Fase 3 — Timeout (`≥ 15 detik`):** Menghentikan permintaan aktif secara terkendali dan beralih ke *Error/Timeout State* dengan penjelasan penyebab dan tombol **Coba Lagi** serta **Ubah Pencarian**.

*(Catatan: Ambang waktu 5 detik dan 15 detik dapat dikonfigurasi untuk kebutuhan pengujian/simulasi skenario.)*

### 2.3 Global Error Handling
Seluruh kegagalan harus menampilkan pesan berbahasa Indonesia sederhana tanpa kode teknis mentah:
- **Koneksi terputus (*Offline*):** *"Koneksi internet Anda sedang terputus. Periksa jaringan Anda, lalu coba kembali."*
- **Batas waktu habis (*Timeout*):** *"Pencarian melebihi batas waktu tunggu. Layanan mungkin sedang sibuk. Silakan coba lagi atau ubah tanggal pencarian."*
- **Gangguan layanan (*Server Error*):** *"Terjadi kendala sementara saat memuat jadwal penerbangan. Silakan coba kembali beberapa saat lagi."*

---

## 3. Flight Search Form Interaction (PP & Sekali Jalan)

### 3.1 Trigger
Pengguna berada pada `PAGE-01` dan berinteraksi dengan formulir pencarian penerbangan.

### 3.2 Interaction Flow
1. Pengguna memilih jenis perjalanan (**Sekali Jalan** atau **Pulang-Pergi**).
   - Jika memilih **Pulang-Pergi**, field **Tanggal Kepulangan** ditampilkan secara aktif dengan penanda wajib.
   - Jika beralih kembali ke **Sekali Jalan**, field **Tanggal Kepulangan** disembunyikan/dinonaktifkan sementara.
2. Pengguna memilih **Kota/Bandara Asal** dan **Kota/Bandara Tujuan** (dapat menukar rute dengan tombol *Swap*).
3. Pengguna memilih **Tanggal Keberangkatan**, dan untuk PP memilih **Tanggal Kepulangan**.
4. Pengguna mengatur **Jumlah Penumpang** (default: 1 Dewasa).
5. Pengguna secara opsional memasukkan atau memilih **Kode Promo**.
6. Sistem memperbarui **Ringkasan Cek Data** secara otomatis setiap kali field berubah agar pengguna mudah memeriksa ulang input (mendukung kebiasaan U1 & U5).
7. Pengguna menekan tombol **"Temukan Penerbangan"**.
8. Sistem menjalankan validasi sisi klien secara instan.
   - Jika tidak valid: pengiriman ditahan, field bermasalah disorot, fokus/scroll diarahkan ke field tersebut, dan pesan panduan ditampilkan.
   - Jika valid: tombol dinonaktifkan, status beralih ke `Searching`, dan sistem membuka `PAGE-02`.

### 3.3 Field Interaction

| Field | Interaction |
| :--- | :--- |
| Jenis Perjalanan | Segmented Toggle (`Sekali Jalan` / `Pulang-Pergi`) |
| Kota/Bandara Asal | Searchable Select / Bottom Sheet daftar bandara |
| Tukar Rute (*Swap*) | Icon Button menukar nilai Asal ↔ Tujuan secara instan |
| Kota/Bandara Tujuan | Searchable Select / Bottom Sheet daftar bandara |
| Tanggal Keberangkatan | Date Picker (tanggal masa lalu non-aktif) |
| Tanggal Kepulangan | Date Picker (aktif pada mode PP; tanggal `< tanggal berangkat` non-aktif) |
| Jumlah Penumpang | Stepper Dewasa (`≥ 1`), Anak (`≥ 0`), Bayi (`0` hingga `≤ Dewasa`) |
| Kode / Pilihan Promo | Text Input opsional + tombol *"Lihat Promo"* |

### 3.4 Validation Rules
- **Kota Asal:** Wajib diisi.
- **Kota Tujuan:** Wajib diisi dan tidak boleh sama dengan Kota Asal. Pesan: *"Kota tujuan harus berbeda dari kota asal."*
- **Tanggal Keberangkatan:** Wajib diisi dan tidak boleh sebelum hari ini. Pesan: *"Pilih tanggal keberangkatan mulai hari ini atau setelahnya."*
- **Tanggal Kepulangan (Mode Pulang-Pergi):**
  - Wajib diisi. Pesan: *"Tanggal kembali belum diisi. Pilih tanggal kembali untuk pencarian pulang-pergi."*
  - Tidak boleh lebih awal dari Tanggal Keberangkatan. Pesan: *"Tanggal kembali tidak boleh lebih awal dari tanggal keberangkatan."*
- **Jumlah Penumpang:** Minimal 1 Dewasa; jumlah Bayi tidak boleh melebihi jumlah Dewasa.
- **Kode Promo:** Opsional; spasi di awal/akhir dipangkas otomatis (*trim*).

### 3.5 Form States

| State | Expected Behavior |
| :--- | :--- |
| Default | Mode awal terpilih, input kosong atau memuat data sesi terakhir |
| Focus | Field menampilkan *border* hijau `#00843D` yang jelas |
| Invalid | Field menampilkan *border* merah `#DC2626`, ikon peringatan, dan pesan panduan tepat di bawah field; tidak memicu *loading* |
| Submitting / Searching | Tombol **"Temukan Penerbangan"** dinonaktifkan dengan label *"Mencari..."* |
| Recovered | Saat kembali dari hasil/kendala, seluruh data sebelumnya tetap terisi lengkap |

### 3.6 Duplicate Submission Prevention
- Tombol **"Temukan Penerbangan"** segera dinonaktifkan saat validasi lulus dan permintaan dikirim.
- Sistem mengabaikan klik berulang selama permintaan pencarian aktif masih berjalan.
- Hanya satu permintaan pencarian yang diproses pada satu waktu; apabila pengguna menekan **Batalkan Pencarian**, permintaan aktif dibatalkan (*abort*) agar respons lama tidak menimpa tampilan.

---

## 4. Search Status State Machine (`PAGE-02` & `PAGE-03`)

### 4.1 Available States
1. `Idle` — Pengguna mengisi atau mengubah formulir pencarian.
2. `Validating` — Pemeriksaan kelengkapan dan logika input di sisi klien.
3. `Searching` — Permintaan sedang diproses (`0 – 5 detik`).
4. `ExtendedWait` — Permintaan masih diproses melebihi ambang normal (`> 5 detik`).
5. `Success` — Daftar jadwal penerbangan berhasil dimuat.
6. `Empty` — Permintaan berhasil, tetapi tidak ada jadwal penerbangan pada rute/tanggal tersebut.
7. `Error` — Terjadi kegagalan jaringan atau layanan.
8. `Timeout` — Permintaan melewati batas waktu tunggu (`≥ 15 detik`).

### 4.2 State Transitions

| Current State | Trigger / Event | Next State | Expected Behavior |
| :--- | :--- | :--- | :--- |
| `Idle` | Klik "Temukan Penerbangan" | `Validating` | Menjalankan validasi seluruh field wajib |
| `Validating` | Ada field tidak valid (mis. tanggal kembali PP kosong) | `Idle` (Invalid) | Tahan pencarian, sorot field, tampilkan pesan panduan |
| `Validating` | Semua field valid | `Searching` | Nonaktifkan tombol, tampilkan `PAGE-02` dengan status *"Sedang mencari..."* |
| `Searching` | Durasi melewati 5 detik tanpa respons | `ExtendedWait` | Perbarui teks status menjadi *"Membutuhkan waktu lebih lama..."* |
| `Searching` / `ExtendedWait` | Klik "Batalkan Pencarian" | `Idle` | Batalkan permintaan, kembali ke `PAGE-01` dengan data tetap utuh |
| `Searching` / `ExtendedWait` | Respons berhasil dengan jadwal (`> 0`) | `Success` | Tampilkan daftar jadwal PP di `PAGE-03` |
| `Searching` / `ExtendedWait` | Respons berhasil tanpa jadwal (`0`) | `Empty` | Tampilkan *Empty State* + tombol **Ubah Pencarian** & **Coba Lagi** |
| `Searching` / `ExtendedWait` | Koneksi terputus / galat server | `Error` | Tampilkan pesan penyebab non-teknis + tombol pemulihan |
| `ExtendedWait` | Durasi mencapai batas 15 detik | `Timeout` | Hentikan *loading*, tampilkan pesan *timeout* + tombol pemulihan |
| `Empty` / `Error` / `Timeout` | Klik **Coba Lagi** | `Searching` | Kirim ulang pencarian dengan parameter yang sama |
| `Empty` / `Error` / `Timeout` | Klik **Ubah Pencarian** | `Idle` | Kembali ke `PAGE-01` dengan seluruh input tetap terisi |

---

## 5. Results & Recovery Interaction (`PAGE-03`)

### 5.1 Round-Trip Flight Selection & Sorting
- Pada mode Pulang-Pergi (`Success`), halaman hasil menampilkan pemilih tahap **1. Penerbangan Berangkat** dan **2. Penerbangan Pulang**.
- Pilihan pengurutan dasar:
  - **Harga Termurah** (default)
  - **Keberangkatan Paling Awal**
  - **Durasi Tersingkat**
- Mengubah urutan memperbarui daftar secara instan tanpa memuat ulang pencarian ke server.

### 5.2 Recovery Actions (Saat `Empty`, `Error`, atau `Timeout`)
- **Coba Lagi:** Menjalankan kembali pencarian menggunakan data tersimpan; tombol dinonaktifkan selama percobaan ulang berlangsung.
- **Ubah Pencarian:** Membuka kembali `PAGE-01` dengan seluruh nilai rute, tanggal, penumpang, dan promo tetap terisi sehingga pengguna cukup memperbaiki bagian yang diinginkan.
- **Hubungi Bantuan / CS:** Membuka `PAGE-05` dengan membawa ringkasan konteks kendala terakhir (rute, tanggal, jenis kendala).

---

## 6. Promo Transparency Interaction (`PAGE-04` & `PAGE-01`)

### 6.1 Viewing Promo Details
- Pengguna memilih salah satu kartu promo pada `PAGE-04` atau mengeklik *"Lihat Promo"* pada formulir pencarian.
- Sistem membuka panel detail promo yang menampilkan secara eksplisit: kode promo, besaran potongan, periode pemesanan, periode terbang, rute berlaku, dan syarat ketentuan.

### 6.2 Applying Promo & Eligibility Feedback
- Pengguna mengeklik **"Gunakan pada Pencarian"** → kode promo otomatis terisi pada `PAGE-01` dan toast konfirmasi ditampilkan.
- Saat pencarian dijalankan dengan kode promo:
  - **Memenuhi syarat:** Kartu penerbangan menampilkan lencana promo aktif dan potongan harga.
  - **Tidak memenuhi syarat:** Hasil penerbangan reguler tetap ditampilkan disertai *inline alert* berwarna *Warning* yang menyebutkan alasan spesifik, misalnya:
    - *"Promo [KODE] tidak berlaku untuk tanggal keberangkatan yang dipilih (berlaku 1–30 Nov 2026)."*
    - *"Promo [KODE] hanya berlaku untuk rute tertentu."*
    - *"Kode promo tidak ditemukan atau masa berlakunya telah berakhir."*

---

## 7. Customer Service & Help Interaction (`PAGE-05`)

### 7.1 Self-Service Troubleshooting
- Menampilkan akordeon panduan singkat (misalnya: *"Kenapa hasil pencarian belum muncul?"*, *"Kenapa promo tidak dapat digunakan?"*) yang dapat dibuka-tutup secara instan.

### 7.2 Contacting Customer Service
- Menampilkan kartu status layanan CS lengkap dengan **status operasional** dan **estimasi waktu respons** (contoh: *"Online · Estimasi respons 5–10 menit"*).
- Jika pengguna masuk dari halaman kendala pencarian, ringkasan konteks pencarian (rute, tanggal, jenis kendala) ditampilkan agar pengguna tidak perlu menjelaskan ulang dari nol.

---

## 8. Empty State Interaction

| Page / View | Condition | Message | Primary Action | Secondary Action |
| :--- | :--- | :--- | :--- | :--- |
| Hasil Pencarian (`PAGE-03`) | Jadwal tidak tersedia | Tidak ada jadwal penerbangan tersedia untuk rute dan tanggal yang Anda pilih. | Ubah Pencarian | Coba Lagi |
| Daftar Promo (`PAGE-04`) | Belum ada promo aktif | Saat ini belum ada promo penerbangan yang aktif. | Cari Tiket Reguler | — |
| Daftar Bandara (Picker) | Kata kunci tidak cocok | Kota atau bandara tidak ditemukan. Periksa ejaan Anda. | Hapus Kata Kunci | — |

---

## 9. Responsive Interaction

- **Mobile (`< 640px`):** Pemilih bandara, kalender PP, penumpang, dan detail promo menggunakan *bottom sheet* atau dialog layar penuh; tombol utama berada di posisi mudah dijangkau dengan lebar penuh.
- **Tablet (`640–1023px`):** Formulir 2 kolom; modal menyesuaikan lebar layar.
- **Desktop (`≥ 1024px`):** Pemilih bandara dan kalender menggunakan *popover* atau modal terpusat; mendukung navigasi penuh menggunakan keyboard (`Tab`, `Enter`, `Escape`).

---

## 10. Data Consistency

Seluruh perubahan data pencarian harus selalu konsisten pada:
- Formulir Pencarian (`PAGE-01`)
- Ringkasan Cek Data sebelum cari
- Header Konteks saat *Loading* (`PAGE-02`)
- Header Ringkasan di Halaman Hasil / Kendala (`PAGE-03`)
- Status Kelayakan Promo
- Konteks Bantuan pada `PAGE-05`

---

## 11. Interaction Completion Rules

Sebuah interaksi dinyatakan selesai apabila:
1. Aksi pengguna telah diproses sesuai aturan validasi dan transisi state.
2. Tampilan mencerminkan status proses aktual secara jelas (tidak ada *loading* tanpa status).
3. Data input pengguna tetap terjaga saat terjadi kesalahan atau kembali ke formulir.
4. Tidak terjadi pengiriman permintaan ganda (*duplicate request*).
5. Setiap kendala disertai penjelasan berbahasa sederhana dan tombol pemulihan yang berfungsi.

---

## 12. Interaksi Fitur Pelengkap v1.1 & Pembayaran Prototipe

1. **Airport Search & Recent Searches:** Mengetik pada `AirportPickerModal` menyaring kota/kode secara instan; mengeklik chip *Pencarian Terakhir* langsung mengisi seluruh field formulir.
2. **Round-Trip Calendar & Date Price Strip:** Pemilihan tanggal berangkat pada mode PP otomatis mengarahkan ke langkah pilih tanggal kembali; mengeklik tanggal pada `DatePriceStrip` menggeser tanggal keberangkatan dan menjaga `returnDate >= departureDate` lalu langsung memicu pencarian baru.
3. **Real-Time Promo Check:** Evaluasi kode promo berjalan instan di formulir saat pengguna mengetik atau menerapkan kode.
4. **Live Step-by-Step Progress:** Selama `Searching`/`ExtendedWait`, daftar tahapan diperbarui real-time dan menampilkan hitung mundur menuju batas 15 detik pada `ExtendedWait`.
5. **Compare Flights:** Pengguna dapat menandai 2–3 jadwal pada segmen aktif untuk dibandingkan berdampingan dan memilih langsung dari modal.
6. **Checkout & Unduh E-Tiket:** Setelah jadwal dipilih, tombol **Lanjut ke Pembayaran** membuka validasi data penumpang dan simulasi pembayaran `1,1 detik` sebelum menerbitkan E-Tiket yang dapat diunduh sebagai PNG maupun dicetak sebagai PDF.

---

*End of INTERACTION-SPEC v1.1*
