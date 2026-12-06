# DESIGN SYSTEM

**Project:** Peningkatan Pencarian Penerbangan Pulang-Pergi (PP) — Citilink Mobile  
**Version:** 1.1  
**Status:** Updated (v1.1)  
**Reference:** `README.md` (PRD) v1.1, `UX-SPEC.md` v1.1

---

## 1. Design Direction

### 1.1 Design Concept
**Clean, Clear, and Reassuring Mobile Travel Utility** (selaras dengan identitas visual Citilink Mobile).

Karakteristik desain:
- Antarmuka bersih dan terstruktur agar data perjalanan mudah dipindai.
- Hierarki visual tegas antara formulir input, status pencarian, hasil penerbangan, dan tindakan pemulihan.
- Jarak (*spacing*) konsisten dan nyaman disentuh pada layar perangkat mobile.
- Latar belakang netral lembut untuk menonjolkan kartu jadwal dan status sistem.
- Umpan balik visual yang menenangkan saat menunggu dan tegas saat terjadi kendala.
- Responsif di perangkat mobile (*mobile-first*), tablet, dan desktop.

### 1.2 Design Principles
- **Clarity:** Rute, tanggal, status pencarian, dan pesan kendala harus terbaca dalam sekali pandang.
- **Consistency:** Seluruh halaman pencarian, hasil, promo, dan bantuan memakai token warna, tipografi, dan komponen yang sama.
- **Simplicity:** Hindari elemen dekoratif berlebihan yang mengaburkan informasi promo atau status sistem (menjawab temuan Dashboard Promo WS1).
- **Accessibility:** Pastikan kontras warna memenuhi standar keterbacaan dan status tidak pernah disampaikan hanya melalui warna.
- **Scalability:** Komponen kartu, lencana status, dan panel kendala dirancang modular agar mudah digunakan kembali.

---

## 2. Color System

### 2.1 Primary Colors (Citilink Brand Accent)

| Token | Hex | Usage |
| :--- | :--- | :--- |
| Primary | `#00843D` | Tombol utama ("Temukan Penerbangan", "Coba Lagi"), tab aktif, fokus utama |
| Primary Hover | `#006B31` | Status *hover* / *pressed* tombol utama |
| Primary Light | `#E6F4EC` | Latar sorotan tanggal terpilih, *active navigation*, ringkasan aktif |
| Primary Dark | `#005226` | Penekanan teks atau ikon di atas latar *Primary Light* |

### 2.2 Neutral Colors

| Token | Hex | Usage |
| :--- | :--- | :--- |
| Background | `#F8FAFC` | Latar belakang utama halaman |
| Surface | `#FFFFFF` | Kartu pencarian, kartu penerbangan, modal, *bottom sheet* |
| Surface Secondary | `#F1F5F9` | Latar field non-aktif, area ringkasan sekunder, *skeleton* dasar |
| Border | `#E2E8F0` | Garis pemisah (*divider*) dan batas (*border*) kartu/input |
| Text Primary | `#0F172A` | Judul halaman, rute bandara, jam terbang, harga utama |
| Text Secondary | `#475569` | Label field, keterangan durasi, teks penjelasan kendala |
| Text Muted | `#94A3B8` | *Placeholder*, teks non-aktif (*disabled*), metadata sekunder |

### 2.3 Semantic Colors

| Token | Hex | Usage |
| :--- | :--- | :--- |
| Success | `#16A34A` | Pencarian berhasil, promo berlaku, konfirmasi tindakan |
| Success Light | `#DCFCE7` | Latar lencana *Success* dan banner promo aktif |
| Warning | `#D97706` | Status waktu tunggu lebih lama (*extended wait*), promo tidak memenuhi syarat |
| Warning Light | `#FEF3C7` | Latar banner peringatan dan *extended wait* |
| Danger | `#DC2626` | Validasi gagal (mis. tanggal kembali PP kosong), kendala/*error*, *timeout* |
| Danger Light | `#FEE2E2` | Latar panel kesalahan dan sorotan input tidak valid |
| Info | `#0284C7` | Status sedang mencari, informasi estimasi respons CS, panduan |
| Info Light | `#E0F2FE` | Latar lencana informasi dan kartu panduan |

### 2.4 Search Status Colors

| Status Pencarian | Text / Icon Color | Background |
| :--- | :--- | :--- |
| Sedang Mencari | `#0284C7` | `#E0F2FE` |
| Waktu Tunggu Lebih Lama | `#D97706` | `#FEF3C7` |
| Pencarian Berhasil | `#16A34A` | `#DCFCE7` |
| Jadwal Tidak Ditemukan | `#475569` | `#F1F5F9` |
| Terjadi Kendala / Timeout | `#DC2626` | `#FEE2E2` |

*Aturan wajib:* Warna status tidak boleh menjadi satu-satunya penanda. Setiap status pencarian wajib disertai label teks dan ikon yang sesuai.

---

## 3. Typography System

### 3.1 Font Family
- **Primary Font:** `Inter`
- **Fallback:** `system-ui`, `-apple-system`, `sans-serif`

### 3.2 Typography Scale

| Token | Size | Weight | Usage |
| :--- | :--- | :--- | :--- |
| Display | `28px` | `700` | Judul hero atau kode bandara utama (mis. `SUB ↔ CGK`) |
| H1 | `24px` | `700` | Judul halaman |
| H2 | `20px` | `600` | Judul bagian (*section heading*) dan judul status kendala |
| H3 | `16px` | `600` | Judul kartu penerbangan, judul promo, judul modal |
| Body Large | `16px` | `400` | Nilai input utama dan pesan penjelasan penting |
| Body | `14px` | `400` | Teks isi standar, deskripsi syarat promo, label tombol |
| Body Small | `13px` | `400` | Teks pendukung, keterangan validasi field |
| Caption | `12px` | `500` | Metadata, lencana status, durasi penerbangan, label navigasi |

**Line Height:**
- Heading: `1.25–1.35`
- Body: `1.5`
- Caption: `1.4`

---

## 4. Spacing System

Gunakan skala kelipatan `4px`:

| Token | Value | Usage |
| :--- | :--- | :--- |
| `space-1` | `4px` | Jarak kecil antar-ikon dan teks atau label dengan pesan *error* |
| `space-2` | `8px` | Jarak antarelemen dalam satu kelompok kompak |
| `space-3` | `12px` | Jarak antarkomponen dalam kartu |
| `space-4` | `16px` | *Padding* standar halaman mobile dan *padding* kartu |
| `space-5` | `20px` | Jarak antarbagian (*section*) pada mobile |
| `space-6` | `24px` | *Padding* halaman tablet dan jarak antarkartu besar |
| `space-8` | `32px` | *Padding* halaman desktop dan pemisah bagian utama |
| `space-10` | `40px` | Pemisah antarblok halaman utama |
| `space-12` | `48px` | Tinggi minimum target sentuh tombol utama mobile |

---

## 5. Layout System

### 5.1 Main Layout
- **Mobile (*Primary — < 640px*):**
  - Tata letak satu kolom (*single-column*).
  - *Page padding*: `16px`.
  - Navigasi bawah (*bottom navigation bar*) setinggi `64px` dengan 3 menu utama.
  - Tombol aksi utama (*"Temukan Penerbangan"*, *"Coba Lagi"*) selebar penuh (*full-width*) dengan tinggi minimum `48px`.
- **Tablet (*640–1023px*):**
  - Tata letak adaptif 2 kolom untuk formulir pencarian dan daftar kartu promo.
  - *Page padding*: `24px`.
- **Desktop (*≥ 1024px*):**
  - Navigasi atas (*top bar*) atau *sidebar* ringkas (`240px`).
  - *Page padding*: `32px`.
  - Lebar maksimum konten: `1200px` (atau `1440px` untuk *wide desktop*).

### 5.2 Responsive Breakpoints

| Breakpoint | Width | Layout |
| :--- | :--- | :--- |
| Mobile | `< 640px` | Single column, *bottom navigation*, *bottom sheet* |
| Tablet | `640–1023px` | Adaptive 2-column form & cards |
| Desktop | `≥ 1024px` | Top bar / sidebar layout, modal terpusat |
| Wide Desktop | `≥ 1440px` | Maximum content width terpusat |

---

## 6. Component Design Specifications

### 6.1 Buttons
**Types:** Primary Button, Secondary Button, Outline Button, Ghost Button, Danger Button, Icon Button.

**Specifications:**
- Tinggi standar: `44px` (mobile utama: `48px`, kecil: `36px`).
- *Horizontal padding*: `16px`.
- *Border radius*: `10px`.
- *Font size*: `14px`, *Font weight*: `600`.
- Transisi: `150ms ease`.
- Status *disabled/loading*: opasitas `0.65`, kursor non-aktif, dilengkapi indikator *spinner* kecil + teks status (mis. *"Mencari..."*).

### 6.2 Input Fields & Selectors
**Types:** Searchable Airport Select, Date Picker, Passenger Stepper, Promo Text Input, Segmented Toggle (Sekali Jalan / PP).

**Specifications:**
- Tinggi minimum: `48px` (nyaman disentuh di mobile).
- *Border*: `1px solid #E2E8F0` (fokus: `2px solid #00843D`; tidak valid: `2px solid #DC2626` dengan latar `#FEF2F2` tipis).
- *Border radius*: `10px`.
- *Padding*: `12px 14px`.
- *Font size*: `14px`–`16px`.
- Setiap field wajib memiliki label jelas di atasnya dan slot pesan validasi tepat di bawahnya.

### 6.3 Cards
**Types:** Search Form Card, Search Summary Bar, Flight Result Card, Status/Recovery Panel Card, Promo Card, Help/CS Card.

**Specifications:**
- *Background*: `#FFFFFF`.
- *Border*: `1px solid #E2E8F0`.
- *Border radius*: `12px`.
- *Padding*: `16px` (mobile) / `20px` (tablet & desktop).
- *Shadow*: `0 1px 3px rgba(15, 23, 42, 0.06)`.
- Jarak antarkartu: `12px`–`16px`.

### 6.4 Status Badge & Search Status Banner
**Specifications:**
- *Border radius*: `999px` (badge) atau `10px` (banner).
- *Padding*: `4px 10px` (badge) atau `12px 14px` (banner).
- *Font size*: `12px` (badge) / `13px–14px` (banner), *Font weight*: `500`.
- Selalu memuat ikon (16px) + teks status yang eksplisit.
- Varian: `Searching`, `Extended Wait`, `Success`, `Empty`, `Error / Timeout`, `Promo Eligible`, `Promo Ineligible`.

### 6.5 Navigation
- **Mobile:** *Bottom Navigation Bar* (3 item: Cari Tiket, Promo, Bantuan) dengan ikon + label teks selalu terlihat; item aktif memakai warna `#00843D` dan indikator latar `#E6F4EC`.
- **Desktop:** *Top Navigation Bar* atau *Sidebar* dengan penanda item aktif yang konsisten.

### 6.6 Modal & Bottom Sheet
**Specifications:**
- *Background*: `#FFFFFF`.
- *Border radius*: `16px 16px 0 0` (*bottom sheet* mobile) / `12px` (modal desktop, lebar maks. `480px`).
- *Padding*: `20px`–`24px`.
- *Overlay*: `rgba(15, 23, 42, 0.45)`.
- Penggunaan: pemilih bandara, kalender tanggal pergi–pulang, pemilih penumpang, detail syarat promo, konfirmasi pembatalan pencarian.

### 6.7 Toast & Inline Alert
- **Toast:** Untuk umpan balik singkat non-kritis (mis. *"Kode promo diterapkan"*, *"Rute ditukar"*), durasi 3–4 detik, posisi atas layar.
- **Inline Alert / Recovery Panel:** Wajib digunakan untuk validasi formulir, promo tidak memenuhi syarat, dan kegagalan pencarian agar pesan tetap terlihat sampai pengguna menyelesaikannya.

---

## 7. Flight Search & Status Components

### 7.1 Round-Trip Date Picker Component
Elemen wajib:
- Indikator jelas untuk **Tanggal Berangkat** dan **Tanggal Kembali**.
- Penanda visual rentang tanggal terpilih (*Primary* di ujung, *Primary Light* di rentang tengah).
- Tanggal di masa lalu dinonaktifkan (*muted* dan tidak dapat dipilih).
- Pada mode PP, apabila baru memilih tanggal berangkat, petunjuk bagian atas otomatis mengarahkan: *"Sekarang pilih tanggal kembali"*.

### 7.2 Search Progress & Status Feedback Component
Elemen wajib:
- Ringkasan rute & tanggal yang sedang dicari di bagian atas.
- Indikator progres aktif + *skeleton* kartu penerbangan.
- Kotak status dinamis yang berganti teks secara halus saat melewati ambang waktu normal (*Extended Wait*) dan berubah ke panel pemulihan saat *Timeout/Error*.
- Tombol **Batalkan Pencarian** yang selalu aktif selama *loading*.

### 7.3 Error & Recovery State Component
Elemen wajib:
- Ikon status berukuran `40px–48px`.
- Judul kondisi (H2, maksimal 1 baris).
- Penjelasan penyebab non-teknis (Body, 1–2 kalimat singkat).
- Daftar saran langkah singkat (opsional, maksimal 2–3 poin).
- Tombol aksi utama (**Coba Lagi** atau **Ubah Pencarian**) dan aksi sekunder (**Ubah Pencarian** / **Hubungi Bantuan**).

---

## 8. Iconography

Gunakan **Lucide Icons** agar konsisten di seluruh antarmuka.

Aturan:
- Satu keluarga ikon yang seragam (*stroke width* `2px`).
- Ukuran: Kecil `16px`, Standar `20px`, Besar `24px`, Ilustrasi status `40px–48px`.
- Ikon aksi tunggal (*icon-only button*, mis. tombol tukar rute) wajib memiliki *accessible label* (`aria-label`).

Ikon yang direkomendasikan:
- Cari Tiket: `Plane` / `Search`
- Tukar Rute: `ArrowLeftRight` / `ArrowUpDown`
- Tanggal: `Calendar`
- Penumpang: `Users`
- Promo: `Tag` / `TicketPercent`
- Bantuan / CS: `Headphones` / `MessageCircleQuestion`
- Sedang Mencari: `Loader2`
- Waktu Tunggu Lama / Peringatan: `Clock` / `AlertTriangle`
- Kendala / Error: `AlertCircle` / `WifiOff`
- Coba Lagi: `RefreshCw`
- Berhasil: `CheckCircle2`

---

## 9. Design Tokens

Seluruh nilai desain disimpan sebagai token yang dapat digunakan ulang:

```json
{
  "color": {
    "primary": "#00843D",
    "primaryHover": "#006B31",
    "primaryLight": "#E6F4EC",
    "primaryDark": "#005226",
    "background": "#F8FAFC",
    "surface": "#FFFFFF",
    "surfaceSecondary": "#F1F5F9",
    "border": "#E2E8F0",
    "textPrimary": "#0F172A",
    "textSecondary": "#475569",
    "textMuted": "#94A3B8",
    "success": "#16A34A",
    "warning": "#D97706",
    "danger": "#DC2626",
    "info": "#0284C7"
  },
  "radius": {
    "sm": "6px",
    "md": "10px",
    "lg": "12px",
    "sheet": "16px",
    "full": "999px"
  },
  "spacing": {
    "xs": "4px",
    "sm": "8px",
    "md": "16px",
    "lg": "24px",
    "xl": "32px"
  }
}
```

---

## 10. Accessibility Guidelines

1. Rasio kontras teks terhadap latar minimal `4.5:1` untuk teks normal dan `3:1` untuk teks besar/komponen UI (WCAG AA).
2. Status pencarian dan validasi tidak boleh hanya dibedakan melalui warna; wajib disertai teks dan ikon.
3. Setiap field input wajib memiliki `<label>` terasosiasi dan pesan kesalahan terhubung melalui `aria-describedby` atau `role="alert"`.
4. Perubahan status pencarian (*Sedang Mencari* → *Extended Wait* → *Error/Berhasil*) harus diumumkan melalui `aria-live="polite"` (atau `assertive` untuk galat kritis).
5. Seluruh kontrol interaktif mendukung navigasi keyboard dengan indikator fokus yang terlihat jelas.
6. Ukuran area sentuh (*touch target*) tombol dan input pada mobile minimal `44px × 44px`.

---

## 11. Design Consistency Rules

1. Gunakan kembali komponen yang sudah didefinisikan sebelum membuat komponen baru.
2. Jangan memperkenalkan warna di luar palet token tanpa persetujuan.
3. Pertahankan konsistensi ukuran huruf, *spacing* kelipatan 4px, dan *border radius*.
4. Gunakan varian tombol dan pola panel kendala yang sama di seluruh halaman.
5. Hindari elemen dekoratif yang mengurangi keterbacaan informasi jadwal, status, dan syarat promo.
6. Seluruh tampilan responsif wajib mengikuti *breakpoint* yang ditetapkan.

---

## 12. Tambahan Komponen v1.1 (View Switcher, Kalender, Compare, E-Tiket & Print)

- **View Mode Switcher & Smartphone Frame:** Bilah kontrol teratas (`#0F172A`) memuat pengalih mode `Mobile App` | `Desktop Web` dan tombol Panel Simulasi QA; bingkai smartphone menggunakan radius `36px` dan batas `8px solid #0F172A`.
- **Airport Picker & Round-Trip Calendar Modal:** Menggunakan modal/sheet berlatar putih dengan sorotan rentang tanggal `#E6F4EC` dan tanggal terpilih `#00843D`.
- **Date Price Strip (±3 Hari):** Bar gulir horizontal dengan kartu tanggal aktif `#00843D` dan estimasi tarif termurah.
- **Compare Flights Modal:** Grid perbandingan hingga 3 kolom dengan sorotan tarif termurah dan badge hijau.
- **E-Ticket Card & Print Rules (`@media print`):** Kartu beresolusi tinggi dengan QR deterministik (PNG `840px` via Canvas 2D), serta aturan `@media print` yang menyembunyikan elemen `[data-no-print="true"]` dan mencetak penuh `[data-print-ticket="true"]`.

---

*End of DESIGN-SYSTEM v1.1*
