# USER EXPERIENCE SPECIFICATION (UX-SPEC)

**Fitur:** Peningkatan Pencarian Penerbangan Pulang-Pergi (PP) — Citilink Mobile  
**Versi:** 1.1  
**Referensi:** `README.md` (PRD) v1.1, Worksheet 1–8  
**Status:** Updated (v1.1)

---

## 1. UX Overview

### 1.1 UX Objective
Menghadirkan pengalaman pencarian penerbangan pulang-pergi (PP) pada Citilink Mobile yang jelas, terarah, dan bebas dari ketidakpastian, khususnya pada **Moment of Truth (MOT)** saat pengguna menunggu dan memahami hasil atau kendala pencarian.

Pengguna harus dapat:
- Memasukkan dan memeriksa ulang rute serta tanggal keberangkatan dan kepulangan dengan mudah.
- Mengetahui secara langsung apabila data pencarian (seperti tanggal kembali pada perjalanan PP) belum lengkap sebelum proses pencarian dikirim.
- Memahami status proses pencarian secara jelas saat aplikasi sedang memuat data.
- Mengetahui penyebab hasil pencarian belum muncul atau gagal dengan bahasa yang sederhana.
- Menentukan langkah pemulihan secara cepat (*Coba Lagi*, *Ubah Pencarian*, atau *Hubungi Bantuan*) tanpa harus mengulang pengisian data dari awal.
- Memahami syarat dan periode berlaku promo serta mengakses bantuan *Customer Service* dengan ekspektasi waktu respons yang jelas.

### 1.2 UX Design Principles
- **Visibility of System Status:** Pengguna selalu mengetahui apa yang sedang dilakukan sistem (sedang mencari, membutuhkan waktu lebih lama, selesai, tidak ditemukan, atau terkendala).
- **Error Prevention:** Sistem mencegah kesalahan kelengkapan data (terutama tanggal kembali PP yang kosong) sebelum memicu proses *loading*.
- **Simplicity:** Mempertahankan alur input rute dan tanggal yang sederhana dan mudah diikuti (sesuai temuan U4 dan UX-05).
- **Constructive Feedback & Recovery:** Setiap pesan kendala wajib menjelaskan kondisi dengan bahasa non-teknis dan menawarkan tindakan lanjutan yang nyata.
- **State Preservation:** Input pengguna yang sudah benar tidak boleh hilang ketika terjadi galat validasi, *timeout*, atau perubahan pencarian.
- **Accessibility:** Status pencarian dan pesan kesalahan tidak boleh hanya dibedakan melalui warna, melainkan dilengkapi teks dan ikon yang jelas.

---

## 2. User Context

### 2.1 Primary Persona
**Teddy Febriansyah** (Persona Samaran), 20 tahun, Mahasiswa Aktif — Pengguna Citilink Mobile.

Karakteristik:
- Menggunakan Citilink Mobile secara sesekali untuk mencari tiket pulang kampung atau liburan.
- Terbiasa mengisi kota asal, kota tujuan, tanggal berangkat, dan tanggal pulang, lalu memeriksa ulang data sebelum menekan tombol cari.
- Membandingkan jadwal dan harga dengan aplikasi atau maskapai lain jika pencarian terasa lama atau membingungkan.

### 2.2 User Goals

| Goal | Expected Experience |
| :--- | :--- |
| Menyiapkan dan mengisi data pencarian PP | Formulir mudah ditemukan, label jelas, data mudah diperiksa ulang, dan kekurangan data langsung diberitahukan |
| Menjalankan pencarian penerbangan | Indikator status jelas dan informatif sehingga pengguna yakin sistem sedang bekerja |
| Memahami hasil atau kendala *(Moment of Truth)* | Pengguna segera mengetahui apakah jadwal tersedia, tidak tersedia, atau terjadi gangguan beserta penyebabnya |
| Menentukan langkah pemulihan | Tersedia tombol **Coba Lagi** dan **Ubah Pencarian** dengan data sebelumnya tetap tersimpan |
| Memahami promo dan bantuan *(Pendukung)* | Syarat serta periode promo tersaji transparan; bantuan CS mudah diakses dengan estimasi waktu respons |

### 2.3 Main User Scenario
Teddy berencana pulang kampung dan membuka Citilink Mobile untuk mencari tiket penerbangan pulang-pergi (PP). Ia memilih jenis perjalanan Pulang-Pergi, memasukkan kota asal dan kota tujuan, serta memilih tanggal keberangkatan. Tanpa sengaja, Teddy lupa mengisi tanggal kembali lalu menekan **"Temukan Penerbangan"**.

Alih-alih menampilkan layar *loading* tanpa kepastian, sistem langsung menahan pengiriman pencarian, menyorot kolom **Tanggal Kembali**, dan menampilkan pesan singkat: *"Pilih tanggal kembali untuk melanjutkan pencarian pulang-pergi."* Teddy segera memilih tanggal kembali, memeriksa ringkasan perjalanannya, lalu menekan **"Temukan Penerbangan"**.

Selama pencarian berjalan, tampilan menunjukkan status progres yang jelas. Ketika jaringan melambat dan pencarian mengalami kendala *timeout*, sistem menampilkan penjelasan sederhana mengenai kendala koneksi disertai tombol **Coba Lagi** dan **Ubah Pencarian**. Teddy menekan **Coba Lagi** tanpa perlu mengetik ulang rute maupun tanggal, hingga daftar jadwal penerbangan PP berhasil ditampilkan.

---

## 3. Information Architecture (IA)

### 3.1 Sitemap
Struktur navigasi fitur pencarian penerbangan Citilink Mobile:

```text
Citilink Mobile — Pencarian Penerbangan
│
├── Beranda & Pencarian (PAGE-01)
│   ├── Pemilih Jenis Perjalanan (Sekali Jalan / Pulang-Pergi)
│   ├── Formulir Rute, Tanggal, Penumpang & Promo
│   ├── Ringkasan Verifikasi Data Pencarian
│   └── Akses Cepat Promo & Bantuan
│
├── Proses & Status Pencarian (PAGE-02)
│   ├── Status Sedang Mencari (Progres Aktif)
│   ├── Status Waktu Tunggu Lebih Lama (Extended Wait)
│   └── Opsi Batalkan Pencarian
│
├── Hasil Pencarian & Pemulihan Kendala (PAGE-03) [Moment of Truth]
│   ├── Ringkasan Pencarian Aktif + Tombol Ubah
│   ├── Daftar Penerbangan Berangkat & Pulang + Pengurutan
│   ├── Status Jadwal Tidak Ditemukan (Empty State)
│   └── Status Kendala / Timeout (Error & Recovery State)
│
├── Promo Penerbangan (PAGE-04) [Kebutuhan Pendukung]
│   ├── Daftar Promo Aktif
│   ├── Detail Syarat, Rute & Periode Berlaku
│   └── Status Kelayakan Promo pada Pencarian
│
└── Pusat Bantuan & CS (PAGE-05) [Kebutuhan Pendukung]
    ├── Panduan Mandiri Kendala Pencarian
    ├── Estimasi Waktu Respons Customer Service
    └── Akses Chat / Kontak Customer Service
```

### 3.2 Primary Navigation
Navigasi utama (menggunakan *bottom navigation bar* pada mobile dan *sidebar/top bar* pada desktop):
1. **Cari Tiket** (Beranda & Formulir Pencarian)
2. **Promo** (Daftar & Ketentuan Promo)
3. **Bantuan** (Panduan Mandiri & Customer Service)

Halaman **Proses Pencarian** dan **Hasil Pencarian / Kendala** diakses secara kontekstual dari alur pencarian dengan tombol **Kembali** dan **Ubah Pencarian** yang selalu mempertahankan data input.

---

## 4. Page Specification

### PAGE-01: Beranda & Formulir Pencarian Penerbangan
**Purpose**  
Memungkinkan pengguna menyiapkan, mengisi, dan memeriksa ulang seluruh data pencarian penerbangan pulang-pergi sebelum pencarian dijalankan.

**Information Components**
- Tajuk halaman dan penanda fitur pencarian penerbangan.
- Pilihan jenis perjalanan: **Sekali Jalan** dan **Pulang-Pergi (PP)**.
- Field **Kota/Bandara Asal** dan **Kota/Bandara Tujuan** beserta tombol tukar rute (*swap*).
- Field **Tanggal Keberangkatan** dan **Tanggal Kepulangan** (wajib aktif dan bertanda jelas saat mode PP dipilih).
- Field **Jumlah Penumpang** (Dewasa, Anak, Bayi).
- Field **Kode / Pilih Promo** (opsional) dengan tautan singkat lihat syarat promo.
- **Ringkasan Cek Data** singkat sebelum tombol aksi (menampilkan rute & rentang tanggal terpilih).
- Tombol aksi utama: **"Temukan Penerbangan"**.

**Form Fields**

| Field | Type | Required |
| :--- | :--- | :--- |
| Jenis Perjalanan | Segmented Toggle (Sekali Jalan / Pulang-Pergi) | Ya |
| Kota/Bandara Asal | Searchable Select | Ya |
| Kota/Bandara Tujuan | Searchable Select | Ya |
| Tanggal Keberangkatan | Date Picker | Ya |
| Tanggal Kepulangan | Date Picker | Ya (jika Pulang-Pergi) |
| Jumlah Penumpang | Stepper / Selector | Ya (min. 1 Dewasa) |
| Kode / Pilihan Promo | Text Input / Promo Picker | Tidak |

**User Actions**
- Memilih jenis perjalanan (Sekali Jalan atau PP).
- Memilih asal, tujuan, tanggal berangkat, tanggal pulang, jumlah penumpang, dan promo.
- Menukar kota asal dan tujuan.
- Memeriksa ringkasan perjalanan.
- Menekan tombol **"Temukan Penerbangan"**.

**Expected Outcome**  
Pengguna dapat mengisi dan memeriksa data dengan mudah; jika tanggal kembali PP atau field wajib lain kosong, sistem langsung memberi petunjuk pada field terkait tanpa masuk ke layar *loading*.

---

### PAGE-02: Proses & Status Pencarian Penerbangan
**Purpose**  
Memberikan kepastian visual dan tekstual mengenai progres pencarian selama sistem memproses permintaan jadwal penerbangan.

**Information Components**
- Ringkasan konteks pencarian yang sedang diproses (misalnya `SUB ↔ CGK · 12–15 Des · 1 Penumpang`).
- Indikator progres aktif (*spinner/progress bar* terstruktur + *skeleton card*).
- **Teks Status Dinamis** yang berubah sesuai tahapan/durasi (tahap awal: *"Sedang mencari jadwal penerbangan tersedia..."*; tahap waktu tunggu lebih lama: *"Pencarian membutuhkan waktu lebih lama dari biasanya. Sistem masih memproses permintaan Anda..."*).
- Tombol **Batalkan Pencarian** (kembali ke formulir tanpa menghapus data input).

**User Actions**
- Memantau status pencarian.
- Membatalkan pencarian jika ingin mengubah data.

**Expected Outcome**  
Pengguna memahami bahwa aplikasi masih bekerja dan dapat membedakan proses yang normal, proses yang melambat, dan kondisi gagal.

---

### PAGE-03: Hasil Pencarian & Penanganan Kendala *(Moment of Truth)*
**Purpose**  
Menyajikan daftar pilihan jadwal penerbangan PP apabila pencarian berhasil, atau memberikan penjelasan penyebab beserta tombol pemulihan apabila hasil tidak ditemukan atau terjadi kendala.

**Information Components**
- *Sticky header* berisi ringkasan rute, tanggal pergi–pulang, jumlah penumpang, dan tombol **Ubah Pencarian**.
- **Kondisi Berhasil:**
  - Tab/indikator langkah pemilihan **Penerbangan Berangkat** dan **Penerbangan Pulang**.
  - Pengurutan dasar (*Harga Termurah*, *Berangkat Paling Awal*).
  - Kartu penerbangan: nomor penerbangan, jam berangkat–tiba, durasi, harga, dan label status promo.
  - Banner pemberitahuan ringan apabila kode promo yang dimasukkan tidak memenuhi syarat (disertai alasan spesifik), sambil tetap menampilkan jadwal reguler.
- **Kondisi Jadwal Tidak Ditemukan (*Empty State*):**
  - Ikon informatif, judul jelas (*"Jadwal penerbangan tidak ditemukan"*), penjelasan kemungkinan penyebab (tidak ada jadwal pada rute/tanggal tersebut), serta tombol **Ubah Tanggal/Rute** dan **Coba Lagi**.
- **Kondisi Terjadi Kendala / Timeout (*Error State*):**
  - Ikon peringatan, judul jelas sesuai penyebab (*"Pencarian gagal diproses"* atau *"Koneksi internet terganggu"*), penjelasan singkat non-teknis, saran praktis (periksa koneksi atau coba kembali), tombol utama **Coba Lagi**, tombol sekunder **Ubah Pencarian**, dan tautan **Hubungi Bantuan**.

**User Actions**
- Melihat dan membandingkan jadwal berangkat dan pulang.
- Mengurutkan hasil penerbangan.
- Mengubah pencarian tanpa mengulang dari awal.
- Menekan **Coba Lagi** saat terjadi kendala.
- Mengakses bantuan jika kendala berulang.

**Expected Outcome**  
Pengguna memperoleh kepastian penuh pada *Moment of Truth* dan mengetahui langkah lanjutan secara jelas tanpa harus beralih ke aplikasi lain.

---

### PAGE-04: Informasi & Detail Promo *(Kebutuhan Pendukung)*
**Purpose**  
Menyajikan daftar dan detail promo penerbangan secara transparan agar pengguna mengetahui ketersediaan, syarat, rute, dan periode berlakunya.

**Information Components**
- Daftar kartu promo dengan judul, nilai potongan, periode berlaku, dan status (*Aktif* / *Akan Berakhir*).
- Halaman/panel detail promo: kode promo, periode pemesanan, periode terbang, rute yang berlaku, syarat & ketentuan ringkas dalam daftar poin, serta tombol **Gunakan pada Pencarian**.

**User Actions**
- Membaca syarat dan periode berlaku promo.
- Menerapkan promo langsung ke formulir pencarian.

**Expected Outcome**  
Pengguna tidak lagi bingung mengenai alasan promo muncul atau tidak muncul pada pencarian tiket.

---

### PAGE-05: Pusat Bantuan & Customer Service *(Kebutuhan Pendukung)*
**Purpose**  
Menyediakan panduan pemecahan masalah mandiri dan akses ke *Customer Service* disertai ekspektasi waktu respons yang jelas.

**Information Components**
- Daftar panduan singkat kendala umum pencarian (misalnya pencarian lama, jadwal tidak muncul, promo tidak berlaku).
- Kartu status layanan *Customer Service*: status operasional (*Online / Sibuk*) dan **estimasi waktu respons** (contoh: *"Estimasi balasan sekitar 5–10 menit"*).
- Tombol **Mulai Chat dengan CS** (membawa konteks pencarian terakhir secara otomatis jika diakses dari halaman kendala).

**User Actions**
- Membaca panduan singkat untuk pemulihan mandiri.
- Menghubungi *Customer Service* dengan informasi estimasi waktu tunggu yang transparan.

**Expected Outcome**  
Pengguna terbantu menyelesaikan kendala ringan secara mandiri dan memiliki ekspektasi yang jelas ketika membutuhkan bantuan CS.

---

## 5. User Flow

### 5.1 Flow: Pencarian Penerbangan Pulang-Pergi & Validasi Proaktif
```text
Buka Halaman Cari Tiket (PAGE-01)
    |
    v
Pilih Jenis Perjalanan: Pulang-Pergi (PP)
    |
    v
Isi Kota Asal, Kota Tujuan, Tanggal Berangkat, Tanggal Kembali, Penumpang, Promo (Opsional)
    |
    v
Periksa Ringkasan Data Pencarian
    |
    v
Tekan "Temukan Penerbangan"
    |
    v
Validasi Kelengkapan & Logika Input (Sisi Klien)
    |
    +---- Tidak Valid (mis. Tanggal Kembali PP kosong)
    |        |
    |        v
    |    Tahan Pengiriman (Tidak Masuk Loading)
    |        |
    |        v
    |    Sorot Field Terkait + Tampilkan Pesan Panduan Jelas
    |        |
    |        v
    |    Pengguna Melengkapi Data (Input Lain Tetap Tersimpan)
    |        |
    |        +---- Kembali ke Tekan "Temukan Penerbangan"
    |
    +---- Valid
             |
             v
        Masuk Proses Pencarian (PAGE-02)
```

### 5.2 Flow: Status Pencarian & Penanganan Kendala *(Moment of Truth)*
```text
Masuk Proses Pencarian (PAGE-02)
    |
    v
Tampilkan Status: "Sedang mencari jadwal penerbangan..."
(Tombol cari dinonaktifkan; tombol Batalkan tersedia)
    |
    +---- Respons Diterima Cepat (< Ambang Waktu Normal)
    |        |
    |        +---- Jadwal Tersedia  ---> Tampilkan Hasil Penerbangan (PAGE-03)
    |        +---- Jadwal Kosong    ---> Tampilkan Empty State + "Ubah Pencarian"
    |        +---- Galat Sistem     ---> Tampilkan Error State + Penyebab + "Coba Lagi" / "Ubah Pencarian"
    |
    +---- Melebihi Ambang Waktu Normal (Extended Wait)
             |
             v
        Perbarui Status: "Pencarian membutuhkan waktu lebih lama dari biasanya..."
             |
             +---- Respons Diterima Sebelum Timeout ---> Lanjut ke Hasil / Empty / Error State
             |
             +---- Batas Waktu Habis (Timeout)
                      |
                      v
                 Hentikan Loading + Tampilkan Pesan Timeout Non-Teknis
                      |
                      +---- Pilih "Coba Lagi"       ---> Ulangi Pencarian (Data Tetap Tersimpan)
                      +---- Pilih "Ubah Pencarian"  ---> Kembali ke PAGE-01 (Data Tetap Tersimpan)
                      +---- Pilih "Hubungi Bantuan" ---> Buka PAGE-05 (Bawa Konteks Pencarian)
```

### 5.3 Flow: Memeriksa & Menerapkan Promo
```text
Buka Halaman Promo (PAGE-04) atau Klik "Lihat Syarat Promo" di Form
    |
    v
Pilih Promo untuk Melihat Detail (Syarat, Rute, Periode Berlaku)
    |
    v
Tekan "Gunakan pada Pencarian"
    |
    v
Kembali ke Formulir Pencarian (PAGE-01) dengan Kode Promo Terisi
    |
    v
Jalankan Pencarian
    |
    +---- Memenuhi Syarat       ---> Terapkan Promo & Tampilkan Label Promo pada Hasil
    +---- Tidak Memenuhi Syarat ---> Tampilkan Hasil Reguler + Banner Alasan Promo Tidak Berlaku
```

---

## 6. User Interaction Requirements

### 6.1 Form Pencarian & Validasi
- Kolom wajib, khususnya **Tanggal Kepulangan** pada mode Pulang-Pergi, harus terlihat jelas dan terbedakan secara visual saat belum terisi.
- Pesan kesalahan validasi harus muncul tepat di bawah field terkait dan fokus berpindah otomatis ke field yang bermasalah.
- Data input yang sudah diisi tidak boleh terhapus ketika validasi gagal atau saat pengguna kembali dari halaman hasil/kendala.

### 6.2 Status Pencarian & Umpan Balik Menunggu
- Selama proses pencarian, tampilan wajib menampilkan keterangan teks yang informatif bersama indikator visual (bukan sekadar *spinner* kosong).
- Apabila waktu tunggu melewati ambang batas normal, teks status harus diperbarui agar pengguna tidak mengira aplikasi macet.
- Pengguna dapat membatalkan proses pencarian yang terlalu lama kapan saja.

### 6.3 Penanganan Kendala & Pemulihan
- Pesan kendala harus menyebutkan kondisi yang terjadi dengan bahasa sehari-hari (misalnya *"Koneksi internet terputus"* atau *"Pencarian melebihi batas waktu"*).
- Tombol **Coba Lagi** dan **Ubah Pencarian** harus ditempatkan secara menonjol di bawah pesan kendala.

### 6.4 Promo & Bantuan
- Syarat dan periode berlaku promo harus dapat dibaca tanpa harus menebak atau berpindah ke halaman eksternal yang terblokir.
- Akses ke *Customer Service* harus menampilkan estimasi waktu respons sebelum pengguna memulai percakapan.

---

## 7. Responsive Experience

### Mobile (*Primary Target — < 640px*)
- Navigasi utama menggunakan *bottom navigation bar* dengan ikon dan label terlihat jelas.
- Formulir pencarian menggunakan tata letak satu kolom dengan tombol **"Temukan Penerbangan"** selebar layar (*full-width*) yang mudah dijangkau ibu jari.
- Pemilih tanggal dan penumpang menggunakan *bottom sheet* atau dialog layar penuh agar nyaman disentuh.
- Kartu hasil penerbangan dan panel kendala ditumpuk secara vertikal dengan hierarki teks yang ringkas.

### Tablet (*640–1023px*)
- Formulir pencarian menggunakan tata letak dua kolom adaptif (Asal–Tujuan sejajar, Tanggal Berangkat–Pulang sejajar).
- Ringkasan pencarian tetap tampil di bagian atas halaman hasil.

### Desktop (*≥ 1024px*)
- Navigasi utama menggunakan *top navigation bar* atau *sidebar* ringkas.
- Konten dibatasi lebar maksimum agar keterbacaan formulir dan kartu penerbangan tetap optimal.
- Panel detail promo dan bantuan dapat ditampilkan sebagai modal terpusat atau panel samping.

---

## 8. Empty States

Sistem harus menyediakan tampilan yang informatif pada setiap kondisi kosong:

- **Jadwal Penerbangan Tidak Ditemukan:**
  - Pesan: *"Tidak ada jadwal penerbangan tersedia untuk rute dan tanggal yang Anda pilih."*
  - Penjelasan: *"Coba ubah tanggal keberangkatan, tanggal kembali, atau pilih rute alternatif."*
  - Aksi: **"Ubah Pencarian"** (utama), **"Coba Lagi"** (sekunder).
- **Daftar Promo Kosong:**
  - Pesan: *"Saat ini belum ada promo penerbangan yang aktif."*
  - Aksi: **"Cari Tiket Reguler"**.
- **Pencarian Banding / Filter Tidak Ada Hasil:**
  - Pesan: *"Tidak ada penerbangan yang sesuai dengan kriteria pengurutan/filter saat ini."*
  - Aksi: **"Reset Filter"**.

---

## 9. UX Error Prevention

1. Mencegah pengiriman formulir pencarian PP apabila **Tanggal Kepulangan** belum diisi, dengan pesan panduan langsung di kolom terkait.
2. Menonaktifkan pilihan tanggal di masa lalu pada *date picker* serta otomatis menyesuaikan batas minimal tanggal kembali agar tidak lebih awal dari tanggal berangkat.
3. Mencegah pemilihan kota asal dan kota tujuan yang sama.
4. Menonaktifkan tombol **"Temukan Penerbangan"** selama permintaan sedang diproses untuk mencegah *double submit*.
5. Menampilkan ringkasan rute dan tanggal sebelum pencarian dijalankan agar pengguna mudah memeriksa ulang data (mendukung kebiasaan U1 dan U5).
6. Menyediakan batas waktu (*timeout*) terkendali agar pengguna tidak terjebak dalam *loading* tanpa akhir.

---

## 10. UX Deliverables

Dokumen UX ini menjadi acuan untuk menghasilkan:
- Sitemap & Arsitektur Informasi.
- User Flow (Pencarian PP, Status & Pemulihan Kendala, Promo).
- Page Specification (PAGE-01 s.d. PAGE-05).
- Wireframe & Interactive Prototype.
- UI Design (mengacu pada `DESIGN-SYSTEM.md`).
- Interaction Specification (mengacu pada `INTERACTION-SPEC.md`).

---

## 11. UX Design Constraints

1. Seluruh halaman harus berfokus pada penyelesaian masalah utama pada *Moment of Truth* (kejelasan status pencarian, penyebab kendala, dan langkah pemulihan).
2. Alur dasar pengisian rute dan tanggal harus tetap sederhana tanpa menambah langkah yang tidak perlu (UX-05).
3. Tidak boleh ada tombol, tautan, atau menu navigasi yang tidak berfungsi atau menampilkan halaman terblokir.
4. Tidak boleh menambahkan fitur di luar ruang lingkup `PRD.md` (seperti pembayaran atau *check-in*) tanpa persetujuan.
5. Setiap pesan status dan kendala harus bebas dari kode teknis mentah dan dapat dipahami pengguna awam.

---

## 12. Pembaruan Arsitektur & Spesifikasi Halaman v1.1

### Mode Tampilan (View Mode Switcher)
- **Mobile App (Default):** Merender seluruh antarmuka di dalam bingkai simulasi smartphone (`420px`) pada layar lebar, lengkap dengan status bar dan *bottom navigation bar* 4 tab (`Cari Tiket`, `Tiket Saya`, `Promo`, `Bantuan`).
- **Desktop Web:** Merender tata letak *widescreen* (`max-w-6xl`) dengan navigasi header horizontal dan tata letak hasil 2 kolom (panel kontrol kiri + daftar jadwal kanan).

### Spesifikasi Halaman Tambahan (v1.1)
- **PAGE-06: Konfirmasi & Pembayaran Prototipe (`CheckoutPage`)**
  - Menampilkan ringkasan jadwal terpilih, formulir data penumpang utama (`Nama`, `Email`, `Nomor HP`, `NIK/KTM/Paspor`) + tombol contoh cepat, pilihan metode pembayaran simulasi, rincian harga beserta diskon promo, dan tombol **Bayar Sekarang**.
- **PAGE-07: E-Tiket & Unduh Tiket (`ETicketPage` & `MyTicketsPage`)**
  - Menampilkan kartu E-Tiket Resmi (Prototipe) dengan PNR, Nomor E-Tiket, QR Code deterministik, detail penerbangan, tombol **Unduh E-Tiket (PNG)**, **Cetak / Simpan PDF**, serta daftar riwayat di tab **Tiket Saya**.

---

*End of UX-SPEC v1.1*
