import type { Airport, FlightItem, PromoItem } from '../types/flight';

export const AIRPORTS: Airport[] = [
  { code: 'SUB', city: 'Surabaya', name: 'Bandara Internasional Juanda' },
  { code: 'CGK', city: 'Jakarta', name: 'Bandara Internasional Soekarno-Hatta' },
  { code: 'DPS', city: 'Denpasar (Bali)', name: 'Bandara Internasional Ngurah Rai' },
  { code: 'JOG', city: 'Yogyakarta', name: 'Bandara Internasional Yogyakarta (YIA)' },
  { code: 'UPG', city: 'Makassar', name: 'Bandara Internasional Sultan Hasanuddin' },
  { code: 'KNO', city: 'Medan', name: 'Bandara Internasional Kualanamu' },
  { code: 'BPN', city: 'Balikpapan', name: 'Bandara Internasional Sultan Aji Muhammad Sulaiman' },
  { code: 'LOP', city: 'Lombok', name: 'Bandara Internasional Zainuddin Abdul Madjid' },
];

export const PROMOS: PromoItem[] = [
  {
    id: 'promo-1',
    code: 'PULANGKAMPUNG',
    title: 'Hemat Pulang Kampung PP',
    subtitle: 'Potongan langsung Rp120.000 untuk penerbangan semua rute domestik',
    discountType: 'fixed',
    discountValue: 120000,
    bookingPeriod: '1 Nov 2026 – 31 Jan 2027',
    travelStart: '2026-11-01',
    travelEnd: '2027-02-28',
    validRoutes: ['ALL'],
    status: 'active',
    terms: [
      'Berlaku untuk seluruh rute domestik Citilink.',
      'Periode terbang 1 November 2026 hingga 28 Februari 2027.',
      'Potongan otomatis diterapkan pada harga tiket reguler.',
      'Tidak dapat digabungkan dengan kode promo lainnya.',
    ],
  },
  {
    id: 'promo-2',
    code: 'JAWAHEMAT15',
    title: 'Diskon 15% Rute Pulau Jawa',
    subtitle: 'Diskon 15% (maks. Rp150.000) khusus rute SUB ↔ CGK dan SUB ↔ JOG',
    discountType: 'percent',
    discountValue: 15,
    maxDiscount: 150000,
    bookingPeriod: '15 Nov 2026 – 20 Des 2026',
    travelStart: '2026-11-15',
    travelEnd: '2026-12-31',
    validRoutes: ['SUB-CGK', 'CGK-SUB', 'SUB-JOG', 'JOG-SUB', 'CGK-JOG', 'JOG-CGK'],
    status: 'ending_soon',
    terms: [
      'Hanya berlaku untuk rute antara Surabaya (SUB), Jakarta (CGK), dan Yogyakarta (JOG).',
      'Periode terbang 15 November 2026 hingga 31 Desember 2026.',
      'Maksimal potongan Rp150.000 per penerbangan.',
    ],
  },
  {
    id: 'promo-3',
    code: 'BALILIBURAN',
    title: 'Liburan Seru ke Bali',
    subtitle: 'Potongan Rp175.000 khusus penerbangan menuju atau dari Denpasar (DPS)',
    discountType: 'fixed',
    discountValue: 175000,
    bookingPeriod: '1 Nov 2026 – 15 Jan 2027',
    travelStart: '2026-11-01',
    travelEnd: '2027-01-31',
    validRoutes: ['SUB-DPS', 'DPS-SUB', 'CGK-DPS', 'DPS-CGK', 'JOG-DPS', 'DPS-JOG'],
    status: 'active',
    terms: [
      'Khusus rute yang berangkat dari atau menuju Denpasar (DPS).',
      'Periode terbang 1 November 2026 hingga 31 Januari 2027.',
      'Kuota terbatas sesuai ketersediaan kursi promo.',
    ],
  },
  {
    id: 'promo-4',
    code: 'OKTOBERFLASH',
    title: 'Flash Sale Oktober (Berakhir)',
    subtitle: 'Potongan Rp200.000 — masa berlaku promo telah berakhir',
    discountType: 'fixed',
    discountValue: 200000,
    bookingPeriod: '1 Okt 2026 – 31 Okt 2026',
    travelStart: '2026-10-01',
    travelEnd: '2026-10-31',
    validRoutes: ['ALL'],
    status: 'expired',
    terms: [
      'Promo ini telah berakhir pada 31 Oktober 2026.',
      'Disertakan untuk menguji transparansi alasan promo tidak berlaku.',
    ],
  },
];

export const TROUBLESHOOTING_GUIDES = [
  {
    id: 'guide-1',
    question: 'Mengapa tombol "Temukan Penerbangan" tidak langsung mencari saat mode Pulang-Pergi?',
    answer:
      'Pada pencarian Pulang-Pergi (PP), tanggal keberangkatan dan tanggal kepulangan wajib diisi keduanya. Jika salah satu belum diisi, sistem akan menyorot kolom yang kurang agar Anda tidak menunggu proses loading tanpa hasil.',
  },
  {
    id: 'guide-2',
    question: 'Apa yang harus dilakukan jika pencarian membutuhkan waktu lebih lama atau gagal?',
    answer:
      'Periksa indikator status yang muncul di layar. Jika muncul pesan waktu tunggu lebih lama, Anda dapat menunggu sebentar atau menekan "Batalkan Pencarian". Bila terjadi kendala koneksi atau timeout, tekan "Coba Lagi" atau "Ubah Pencarian" tanpa perlu mengetik ulang data Anda.',
  },
  {
    id: 'guide-3',
    question: 'Mengapa kode promo tidak muncul atau tidak memotong harga tiket?',
    answer:
      'Setiap promo memiliki periode terbang, rute yang berlaku, dan masa aktif tertentu. Periksa detail syarat pada menu Promo atau baca banner keterangan di atas daftar hasil penerbangan untuk mengetahui alasan spesifiknya.',
  },
  {
    id: 'guide-4',
    question: 'Mengapa jadwal penerbangan tidak ditemukan pada tanggal pilihan saya?',
    answer:
      'Ketersediaan jadwal dapat berbeda pada rute atau hari tertentu. Tekan tombol "Ubah Pencarian" untuk mencoba tanggal keberangkatan atau kepulangan alternatif.',
  },
];

export function generateMockFlights(origin: string, destination: string, prefix: string): FlightItem[] {
  const basePrice =
    origin === 'SUB' && destination === 'CGK'
      ? 785000
      : origin === 'CGK' && destination === 'SUB'
        ? 810000
        : origin === 'DPS' || destination === 'DPS'
          ? 920000
          : 865000;

  return [
    {
      id: `${prefix}-1`,
      flightNumber: `QG ${prefix === 'OUT' ? '711' : '712'}`,
      origin,
      destination,
      departureTime: '06:15',
      arrivalTime: '07:45',
      durationMinutes: 90,
      price: basePrice,
      seatsLeft: 7,
      baggageKg: 20,
      aircraft: 'Airbus A320',
    },
    {
      id: `${prefix}-2`,
      flightNumber: `QG ${prefix === 'OUT' ? '715' : '716'}`,
      origin,
      destination,
      departureTime: '10:30',
      arrivalTime: '11:55',
      durationMinutes: 85,
      price: basePrice + 95000,
      seatsLeft: 4,
      baggageKg: 20,
      aircraft: 'Airbus A320neo',
    },
    {
      id: `${prefix}-3`,
      flightNumber: `QG ${prefix === 'OUT' ? '719' : '720'}`,
      origin,
      destination,
      departureTime: '14:40',
      arrivalTime: '16:15',
      durationMinutes: 95,
      price: basePrice - 45000,
      seatsLeft: 9,
      baggageKg: 20,
      aircraft: 'Airbus A320',
    },
    {
      id: `${prefix}-4`,
      flightNumber: `QG ${prefix === 'OUT' ? '725' : '726'}`,
      origin,
      destination,
      departureTime: '19:20',
      arrivalTime: '20:45',
      durationMinutes: 85,
      price: basePrice + 55000,
      seatsLeft: 3,
      baggageKg: 20,
      aircraft: 'Airbus A320neo',
    },
  ];
}
