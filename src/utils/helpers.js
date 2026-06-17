// === JINGGA HELPERS ===

const HARI = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
const BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];

export function formatTanggal(date) {
  const d = new Date(date);
  return `${HARI[d.getDay()]}, ${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatTanggalPendek(date) {
  const d = new Date(date);
  return `${d.getDate()} ${BULAN[d.getMonth()].slice(0,3)}`;
}

export function formatWaktu(date) {
  const d = new Date(date);
  return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
}

export function sapaan() {
  const jam = new Date().getHours();
  if (jam < 5) return { sapa: 'Selamat malam', emoji: '🌙', subtitle: 'Belum tidur? Atau baru bangun?' };
  if (jam < 11) return { sapa: 'Selamat pagi', emoji: '🌅', subtitle: 'Hari baru, cerita baru.' };
  if (jam < 15) return { sapa: 'Selamat siang', emoji: '☀️', subtitle: 'Bagaimana harimu sejauh ini?' };
  if (jam < 18) return { sapa: 'Selamat sore', emoji: '🌇', subtitle: 'Sore ini, apa yang ada di pikiranmu?' };
  return { sapa: 'Selamat malam', emoji: '🌙', subtitle: 'Waktunya refleksi hari ini.' };
}

export const MOOD_EMOJI = ['😢','😟','😐','🙂','😊'];
export const MOOD_LABEL = ['Sangat Buruk','Buruk','Biasa','Baik','Sangat Baik'];
export const ENERGY_LABEL = ['Sangat Rendah','Rendah','Sedang','Tinggi','Sangat Tinggi'];

export const CONTEXT_TAGS = [
  { label: '💼 Kerja', value: 'kerja' },
  { label: '👨‍👩‍👧 Keluarga', value: 'keluarga' },
  { label: '❤️ Hubungan', value: 'hubungan' },
  { label: '💰 Keuangan', value: 'keuangan' },
  { label: '📚 Pendidikan', value: 'pendidikan' },
  { label: '🏥 Kesehatan', value: 'kesehatan' },
  { label: '🧘 Diri Sendiri', value: 'diri_sendiri' },
  { label: '👫 Pertemanan', value: 'pertemanan' },
  { label: '🌍 Lingkungan', value: 'lingkungan' },
  { label: '🎯 Tujuan', value: 'tujuan' },
];

export const BODY_PARTS = [
  { label: '🧠 Kepala', value: 'kepala' },
  { label: '💗 Dada', value: 'dada' },
  { label: '🫁 Perut', value: 'perut' },
  { label: '🦴 Punggung', value: 'punggung' },
  { label: '✨ Tidak terasa', value: 'tidak_terasa' },
];

export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function debounce(fn, ms) {
  let t;
  return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}

export function getStreakDays(entries) {
  if (!entries || entries.length === 0) return 0;
  const sorted = entries.map(e => new Date(e.createdAt).toDateString())
    .filter((v, i, a) => a.indexOf(v) === i)
    .sort((a, b) => new Date(b) - new Date(a));

  let streak = 0;
  const today = new Date();
  let checkDate = new Date(today);

  for (let i = 0; i < sorted.length; i++) {
    const dayStr = checkDate.toDateString();
    if (sorted.includes(dayStr)) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else if (i === 0) {
      // Allow today not written yet, check from yesterday
      checkDate.setDate(checkDate.getDate() - 1);
      if (sorted.includes(checkDate.toDateString())) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else break;
    } else break;
  }
  return streak;
}

export function getDaysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(0,0,0,0);
  return d;
}

export function escapeHtml(str) {
  if (typeof str !== 'string') return str;
  const map = { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' };
  return str.replace(/[&<>"']/g, ch => map[ch]);
}
