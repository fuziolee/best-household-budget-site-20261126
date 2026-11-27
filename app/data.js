// Dompet Keluarga — data + state. Semua angka contoh realistis rumah tangga Indonesia
// (keluarga 4 orang, November 2026, dalam Rupiah). State tersimpan di localStorage;
// tombol "Kembalikan contoh" mengembalikan angka awal ini.

export const CATEGORIES = [
  { id: 'makan', name: 'Makan & Belanja', color: '#1E7A4C' },
  { id: 'transport', name: 'Transportasi', color: '#466B7A' },
  { id: 'tagihan', name: 'Tagihan & Listrik', color: '#B97F16' },
  { id: 'pendidikan', name: 'Pendidikan Anak', color: '#7A5AA6' },
  { id: 'kesehatan', name: 'Kesehatan', color: '#2E7D8A' },
  { id: 'hiburan', name: 'Hiburan & Rekreasi', color: '#C25E7A' },
  { id: 'lainnya', name: 'Lainnya', color: '#8A8578' },
];

export const DEFAULT_STATE = {
  month: 'November 2026',
  income: [
    { id: 'gaji', label: 'Gaji pokok', amount: 7500000 },
    { id: 'sampingan', label: 'Penghasilan sampingan', amount: 1000000 },
  ],
  // Anggaran per kategori untuk bulan berjalan.
  budget: {
    makan: 2400000,
    transport: 800000,
    tagihan: 900000,
    pendidikan: 1200000,
    kesehatan: 400000,
    hiburan: 500000,
    lainnya: 300000,
  },
  // Pengeluaran yang sudah terjadi bulan ini (tercatat).
  expenses: [
    { id: 'e01', date: '2026-11-01', desc: 'Belanja mingguan pasar & supermarket', category: 'makan', amount: 685000 },
    { id: 'e02', date: '2026-11-02', desc: 'Token listrik PLN 200 kWh', category: 'tagihan', amount: 312000 },
    { id: 'e03', date: '2026-11-03', desc: 'Bensin motor (2x isi)', category: 'transport', amount: 96000 },
    { id: 'e04', date: '2026-11-05', desc: 'SPP sekolah anak pertama', category: 'pendidikan', amount: 650000 },
    { id: 'e05', date: '2026-11-07', desc: 'Belanja mingguan pasar & supermarket', category: 'makan', amount: 542000 },
    { id: 'e06', date: '2026-11-09', desc: 'Internet rumah (Indihome 50 Mbps)', category: 'tagihan', amount: 275000 },
    { id: 'e07', date: '2026-11-11', desc: 'Obat flu & vitamin keluarga', category: 'kesehatan', amount: 128000 },
    { id: 'e08', date: '2026-11-13', desc: 'Buku & alat tulis anak', category: 'pendidikan', amount: 214000 },
    { id: 'e09', date: '2026-11-15', desc: 'Makan malam keluarga di luar', category: 'hiburan', amount: 185000 },
    { id: 'e10', date: '2026-11-18', desc: 'Ongkos ojek online (seminggu)', category: 'transport', amount: 142000 },
    { id: 'e11', date: '2026-11-20', desc: 'Belanja mingguan pasar & supermarket', category: 'makan', amount: 598000 },
    { id: 'e12', date: '2026-11-22', desc: 'Air galon & gas LPG 3 kg', category: 'tagihan', amount: 96000 },
    { id: 'e13', date: '2026-11-24', desc: 'Periksa gigi anak (puskesmas)', category: 'kesehatan', amount: 75000 },
    { id: 'e14', date: '2026-11-25', desc: 'Langganan streaming film keluarga', category: 'hiburan', amount: 54000 },
  ],
  // Tren 6 bulan terakhir: pemasukan vs pengeluaran aktual.
  trend: [
    { month: 'Jun 26', income: 8200000, spent: 6100000 },
    { month: 'Jul 26', income: 8500000, spent: 6450000 },
    { month: 'Agu 26', income: 8300000, spent: 5980000 },
    { month: 'Sep 26', income: 8500000, spent: 6720000 },
    { month: 'Okt 26', income: 8500000, spent: 6310000 },
    { month: 'Nov 26', income: 8500000, spent: 4052000 },
  ],
  goals: [
    { id: 'g1', name: 'Dana darurat (6x pengeluaran bulanan)', target: 25000000, saved: 9750000, note: 'Target ideal: 6 bulan pengeluaran. Prioritas pertama.' },
    { id: 'g2', name: 'DP motor baru', target: 12000000, saved: 4200000, note: 'Motor lama sudah 9 tahun; ganti tahun depan.' },
    { id: 'g3', name: 'Liburan keluarga ke Yogyakarta', target: 6000000, saved: 1800000, note: 'Tiket kereta + penginapan 3 malam untuk 4 orang.' },
    { id: 'g4', name: 'Biaya masuk sekolah anak kedua', target: 10000000, saved: 3500000, note: 'Pendaftaran tahun ajaran baru Juli 2027.' },
  ],
  tips: [
    { category: 'makan', title: 'Belanja mingguan, bukan harian', text: 'Satu kali belanja besar tiap minggu dengan daftar belanja tertulis menghemat sekitar 15% dibanding belanja harian yang rawan jajan impulsif.', save: '± Rp 300.000/bln' },
    { category: 'makan', title: 'Masak bekal 4 hari seminggu', text: 'Bekal dari rumah untuk dua orang dewasa menggantikan makan siang di luar yang rata-rata Rp 25.000–35.000 per porsi.', save: '± Rp 400.000/bln' },
    { category: 'transport', title: 'Gabung perjalanan & isi bensin pagi', text: 'Satukan antar-jemput anak dengan rute kantor, dan isi bensin di pagi hari saat suhu tangki lebih dingin — selisihnya kecil tapi konsisten.', save: '± Rp 120.000/bln' },
    { category: 'tagihan', title: 'Matikan standby & atur AC 25°C', text: 'Cabut colokan perangkat yang standby dan naikkan suhu AC 1–2 derajat; tagihan listrik keluarga biasanya turun 10–15%.', save: '± Rp 90.000/bln' },
    { category: 'pendidikan', title: 'Beli buku bekas & tukar dengan tetangga', text: 'Buku pelajaran tahun lalu yang masih bagus bisa dibeli setengah harga; alat tulis beli grosir di awal semester.', save: '± Rp 150.000/semester' },
    { category: 'kesehatan', title: 'Manfaatkan BPJS & puskesmas dulu', text: 'Pemeriksaan dasar dan obat generik di faskes tingkat pertama gratis lewat BPJS — simpan klinik swasta untuk kasus yang memang perlu.', save: '± Rp 200.000/bln' },
    { category: 'hiburan', title: 'Satu malam film di rumah per minggu', text: 'Ganti satu kali nonton bioskop dengan malam film keluarga di rumah: popcorn sendiri, lampu redup, tetap terasa spesial.', save: '± Rp 180.000/bln' },
    { category: 'lainnya', title: 'Aturan tunggu 3 hari', text: 'Barang non-esensial di atas Rp 200.000 ditunda 3 hari sebelum dibeli; sebagian besar keinginan hilang sendiri dalam 3 hari itu.', save: '± Rp 250.000/bln' },
  ],
};

const KEY = 'dompet-keluarga-v1';

function clone(x) { return JSON.parse(JSON.stringify(x)); }

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return clone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.expenses)) return clone(DEFAULT_STATE);
    return parsed;
  } catch {
    return clone(DEFAULT_STATE);
  }
}

export function saveState(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* penyimpanan penuh: perubahan tetap tampil di sesi ini */ }
}

export function resetState() {
  try { localStorage.removeItem(KEY); } catch { /* abaikan */ }
  return clone(DEFAULT_STATE);
}

export function totalIncome(state) {
  return state.income.reduce((s, i) => s + (Number(i.amount) || 0), 0);
}

export function totalBudget(state) {
  return CATEGORIES.reduce((s, c) => s + (Number(state.budget[c.id]) || 0), 0);
}

export function spentByCategory(state) {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = 0;
  for (const e of state.expenses) {
    if (out[e.category] !== undefined) out[e.category] += Number(e.amount) || 0;
  }
  return out;
}

export function totalSpent(state) {
  return state.expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
}

export function categoryName(id) {
  return (CATEGORIES.find((c) => c.id === id) || { name: id }).name;
}

export function categoryColor(id) {
  return (CATEGORIES.find((c) => c.id === id) || { color: '#8A8578' }).color;
}

const rupiahFmt = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });
export function rupiah(n) { return rupiahFmt.format(Math.round(Number(n) || 0)); }

export function shortRp(n) {
  const v = Number(n) || 0;
  if (Math.abs(v) >= 1000000) return `Rp ${(v / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt`;
  if (Math.abs(v) >= 1000) return `Rp ${(v / 1000).toLocaleString('id-ID', { maximumFractionDigits: 0 })} rb`;
  return rupiah(v);
}

export function fmtDate(iso) {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function uid(prefix) {
  return `${prefix}${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`;
}
