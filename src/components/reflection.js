// === JINGGA REFLECTION SCREEN ===
import { navigate } from './app.js';
import { getEntryById, getAllEntries } from '../data/storage.js';
import { getJWIZona, generateSaran } from '../engine/analyzer.js';
import { formatTanggal, MOOD_EMOJI } from '../utils/helpers.js';
import { createRadarChart, destroyChart } from '../utils/charts.js';

let radarChart = null;

// Penjelasan setiap dimensi dalam bahasa manusiawi
const DIMENSI_INFO = {
  valensi: {
    nama: '😊 Perasaan (Valensi)',
    arti: 'Seberapa positif atau negatif perasaan yang muncul dalam tulisanmu.',
    tinggi: 'Tulisanmu banyak mengandung kata-kata positif dan hopeful.',
    rendah: 'Tulisanmu banyak mengandung kata-kata negatif atau berat.',
  },
  arousal: {
    nama: '⚡ Energi (Arousal)',
    arti: 'Seberapa tinggi intensitas atau gairah emosi yang kamu rasakan.',
    tinggi: 'Kamu sedang dalam kondisi emosi yang intens — bisa semangat atau cemas.',
    rendah: 'Energimu terasa datar, lelah, atau apatis.',
  },
  dominance: {
    nama: '🦁 Kendali (Dominance)',
    arti: 'Seberapa berdaya dan punya kontrol kamu merasa atas hidupmu.',
    tinggi: 'Kamu merasa bisa mengambil keputusan dan mengendalikan situasi.',
    rendah: 'Kamu mungkin merasa terjebak, terpaksa, atau tidak punya pilihan.',
  },
  kognitif: {
    nama: '🧠 Pola Pikir (Kognitif)',
    arti: 'Seberapa bersih tulisanmu dari pola pikir yang mendistorsi kenyataan.',
    tinggi: 'Pola pikirmu sehat — realistis dan tidak berlebihan.',
    rendah: 'Ada pola pikir distorsi seperti "selalu/tidak pernah" atau melebih-lebihkan.',
  },
  sosial: {
    nama: '🤝 Koneksi Sosial',
    arti: 'Seberapa terhubung kamu merasa dengan orang-orang di sekitarmu.',
    tinggi: 'Kamu merasa ada orang yang peduli dan mendukungmu.',
    rendah: 'Kamu mungkin merasa sendirian atau tidak terhubung dengan orang lain.',
  },
};

const ZONA_INFO = [
  { zona: 'hijau', emoji: '🟢', label: 'Flourishing (80–100)', arti: 'Kamu dalam kondisi yang baik secara emosional. Pertahankan!' },
  { zona: 'kuning', emoji: '🟡', label: 'Functioning (60–79)', arti: 'Kamu berfungsi dengan baik, meski ada beberapa hal yang perlu diperhatikan.' },
  { zona: 'oranye', emoji: '🟠', label: 'Struggling (40–59)', arti: 'Kamu sedang dalam masa yang cukup menantang. Coba cari dukungan.' },
  { zona: 'merah', emoji: '🔴', label: 'In Distress (20–39)', arti: 'Kamu sedang dalam tekanan yang cukup berat. Pertimbangkan bicara dengan seseorang.' },
  { zona: 'kritis', emoji: '⚫', label: 'Crisis (0–19)', arti: 'Kondisimu membutuhkan perhatian segera. Tolong hubungi bantuan profesional.' },
];

export function renderReflection(data = {}) {
  const el = document.createElement('div');
  el.className = 'screen-scroll';
  el.id = 'reflection-screen';

  const entry = getEntryById(data.entryId);
  if (!entry || !entry.analysis) {
    el.innerHTML = `<div class="screen" style="align-items:center;justify-content:center;text-align:center">
      <p>Entri tidak ditemukan</p>
      <button class="btn btn-primary mt-4" id="ref-back">Kembali</button>
    </div>`;
    setTimeout(() => el.querySelector('#ref-back')?.addEventListener('click', () => navigate('home')), 0);
    return el;
  }

  const a = entry.analysis;
  const zona = getJWIZona(a.jwi);
  const saran = generateSaran(
    { valensi: a.valensi, arousal: a.arousal, dominance: a.dominance, cdi: a.cdi, social: a.social },
    a.redFlags
  );

  const allEntries = getAllEntries();
  const currentIdx = allEntries.findIndex(e => e.id === entry.id);
  const prevEntry = allEntries[currentIdx + 1];
  const prevRadar = prevEntry?.analysis ? [
    normalize(prevEntry.analysis.valensi, -1, 1),
    normalizeArousal(prevEntry.analysis.arousal),
    normalize(prevEntry.analysis.dominance, 0, 5),
    (1 - prevEntry.analysis.cdi) * 100,
    normalize(prevEntry.analysis.social, -1, 1),
  ] : null;

  // Skor dalam bahasa manusiawi
  const skorValensi = a.valensi > 0.3 ? 'Positif 😊' : a.valensi > -0.1 ? 'Netral 😐' : a.valensi > -0.5 ? 'Negatif 😟' : 'Sangat Negatif 😢';
  const skorArousal = a.arousal > 3.5 ? 'Sangat Tinggi ⚡' : a.arousal > 2.5 ? 'Normal ✨' : a.arousal > 1.5 ? 'Rendah 🌙' : 'Sangat Rendah 💤';
  const skorDominance = a.dominance > 3.5 ? 'Sangat Berdaya 💪' : a.dominance > 2.5 ? 'Cukup Berdaya 🙂' : a.dominance > 1.5 ? 'Kurang Kendali 😕' : 'Tidak Berdaya 😰';
  const skorKognitif = a.cdi < 0.2 ? 'Pola Pikir Sehat 💚' : a.cdi < 0.5 ? 'Ada Sedikit Distorsi 🟡' : 'Banyak Distorsi 🔴';
  const skorSosial = a.social > 0.3 ? 'Terhubung 🤝' : a.social > -0.3 ? 'Netral 👤' : 'Kurang Terhubung 😔';

  el.innerHTML = `
    <div class="animate-in">
      <button class="btn btn-ghost mb-4" id="ref-back">← Kembali</button>
      <div class="flex items-center gap-3">
        <div class="jwi-badge" style="background:${zona.bg};color:${zona.color};width:56px;height:56px;font-size:var(--fs-xl)">
          ${Math.round(a.jwi)}
        </div>
        <div>
          <h2 style="font-size:var(--fs-2xl)">${zona.emoji} ${jwi_bahasa(zona.zona)}</h2>
          <p class="text-muted" style="font-size:var(--fs-sm)">${formatTanggal(entry.createdAt)}</p>
        </div>
      </div>
      <!-- Penjelasan zona -->
      <div class="zona-keterangan mt-3" style="background:${zona.bg};border-radius:var(--radius-md);padding:var(--sp-3) var(--sp-4)">
        <p style="font-size:var(--fs-sm);color:${zona.color};line-height:1.6">${jwi_penjelasan(zona.zona)}</p>
        <button class="info-btn mt-2" id="btn-zona-guide">🗺️ Lihat semua zona →</button>
      </div>
    </div>

    <div class="reflection-top">
    <!-- Mood Map Radar -->
    <div class="card animate-in animate-delay-1">
      <div class="flex items-center justify-between mb-1">
        <h3>🎯 Peta Emosi</h3>
        <button class="info-btn" id="btn-radar-info">❓ Cara baca</button>
      </div>
      <p class="text-muted" style="font-size:var(--fs-sm);margin-bottom:var(--sp-4)">5 sisi yang membentuk kondisi emosionalmu</p>
      <div style="height:260px;position:relative">
        <canvas id="radar-chart"></canvas>
      </div>

      <!-- Skor dalam bahasa manusiawi -->
      <div class="mood-map-scores mt-4">
        <div class="score-row-full" id="dim-valensi">
          <div class="dim-label">
            <span>😊</span>
            <div>
              <strong style="font-size:var(--fs-sm)">Perasaan</strong>
              <span class="text-muted" style="font-size:var(--fs-xs)"> — positif atau negatif</span>
            </div>
          </div>
          <span class="dim-badge" style="color:${a.valensi > 0 ? 'var(--zona-hijau)' : a.valensi > -0.3 ? 'var(--zona-kuning)' : 'var(--zona-merah)'}">${skorValensi}</span>
        </div>
        <div class="score-row-full" id="dim-arousal">
          <div class="dim-label"><span>⚡</span><div><strong style="font-size:var(--fs-sm)">Energi</strong><span class="text-muted" style="font-size:var(--fs-xs)"> — intensitas emosi</span></div></div>
          <span class="dim-badge">${skorArousal}</span>
        </div>
        <div class="score-row-full" id="dim-dominance">
          <div class="dim-label"><span>🦁</span><div><strong style="font-size:var(--fs-sm)">Kendali</strong><span class="text-muted" style="font-size:var(--fs-xs)"> — rasa berdaya</span></div></div>
          <span class="dim-badge" style="color:${a.dominance > 2.5 ? 'var(--zona-hijau)' : 'var(--zona-oranye)'}">${skorDominance}</span>
        </div>
        <div class="score-row-full" id="dim-kognitif">
          <div class="dim-label"><span>🧠</span><div><strong style="font-size:var(--fs-sm)">Pola Pikir</strong><span class="text-muted" style="font-size:var(--fs-xs)"> — sehat atau terdistorsi</span></div></div>
          <span class="dim-badge" style="color:${a.cdi < 0.2 ? 'var(--zona-hijau)' : a.cdi < 0.5 ? 'var(--zona-kuning)' : 'var(--zona-merah)'}">${skorKognitif}</span>
        </div>
        <div class="score-row-full" id="dim-sosial">
          <div class="dim-label"><span>🤝</span><div><strong style="font-size:var(--fs-sm)">Koneksi Sosial</strong><span class="text-muted" style="font-size:var(--fs-xs)"> — rasa terhubung</span></div></div>
          <span class="dim-badge" style="color:${a.social > 0 ? 'var(--zona-hijau)' : 'var(--zona-oranye)'}">${skorSosial}</span>
        </div>
      </div>
    </div>

    <div>
    <!-- Interpretasi -->
    <div class="card animate-in animate-delay-2">
      <h3 class="mb-2">💬 Apa artinya?</h3>
      <p style="line-height:1.8;color:var(--text-secondary)">${a.profil}</p>
    </div>
    </div>
    </div>

    <!-- Cognitive Distortions -->
    ${a.distortions && a.distortions.length > 0 ? `
    <div class="card mt-4 animate-in animate-delay-2" style="border-left:3px solid var(--zona-oranye)">
      <div class="flex items-center justify-between mb-3">
        <h3>🧠 Pola Pikir Terdeteksi</h3>
        <button class="info-btn" id="btn-distorsi-info">❓ Apa ini?</button>
      </div>
      ${a.distortions.map(d => `
        <div class="distortion-item">
          <div class="flex items-center gap-2 mb-1">
            <span class="tag" style="font-size:var(--fs-xs);padding:2px 8px">${formatDistortionName(d.type)}</span>
          </div>
          <p style="font-size:var(--fs-sm);color:var(--jingga-300);line-height:1.6;margin-top:var(--sp-1)">💡 ${d.edukasi}</p>
        </div>
      `).join('')}
    </div>
    ` : ''}

    <!-- Emosi -->
    ${a.emotions && a.emotions.length > 0 ? `
    <div class="card mt-4 animate-in animate-delay-3">
      <h3 class="mb-1">🎭 Kata-kata Emosi Ditemukan</h3>
      <p class="text-muted mb-3" style="font-size:var(--fs-xs)">Warna hijau = positif · Warna merah = negatif</p>
      <div class="flex flex-wrap gap-2">
        ${a.emotions.slice(0, 12).map(e => `
          <span class="tag" style="${e.score > 0 ? 'border-color:var(--zona-hijau);color:var(--zona-hijau)' : e.score < 0 ? 'border-color:var(--zona-merah);color:var(--zona-merah)' : ''}">
            ${e.word}
          </span>
        `).join('')}
      </div>
    </div>
    ` : ''}

    <!-- Saran -->
    ${saran.type === 'suggestion' ? `
    <div class="card-glass mt-4 animate-in animate-delay-3" style="border-left:3px solid var(--jingga-400)">
      <h3 class="mb-2">🌱 Saran Kecil Untukmu</h3>
      <p class="text-muted" style="font-size:var(--fs-sm);line-height:1.6">${saran.prefix}</p>
      <div class="card mt-3" style="background:rgba(249,115,22,0.08)">
        <p style="font-size:var(--fs-lg)">${saran.saran.emoji} ${saran.saran.nama}</p>
      </div>
    </div>
    ` : ''}

    <!-- Perubahan Mood -->
    ${entry.moodPost ? `
    <div class="card mt-4 animate-in animate-delay-4">
      <h3 class="mb-3">📈 Mood Setelah Menulis</h3>
      <div class="flex items-center justify-center gap-4">
        <div class="text-center">
          <span style="font-size:2rem">${MOOD_EMOJI[entry.moodPre - 1]}</span>
          <p class="text-muted" style="font-size:var(--fs-xs)">Sebelum nulis</p>
        </div>
        <span style="font-size:1.5rem;color:var(--text-muted)">→</span>
        <div class="text-center">
          <span style="font-size:2rem">${MOOD_EMOJI[entry.moodPost - 1]}</span>
          <p class="text-muted" style="font-size:var(--fs-xs)">Setelah nulis</p>
        </div>
        ${entry.moodPost > entry.moodPre
          ? '<div class="text-center"><span style="color:var(--zona-hijau);font-size:1.3rem">↑</span><p class="text-muted" style="font-size:var(--fs-xs)">Lebih baik</p></div>'
          : entry.moodPost < entry.moodPre
          ? '<div class="text-center"><span style="color:var(--zona-merah);font-size:1.3rem">↓</span><p class="text-muted" style="font-size:var(--fs-xs)">Lebih berat</p></div>'
          : '<div class="text-center"><span class="text-muted;font-size:1.3rem">=</span><p class="text-muted" style="font-size:var(--fs-xs)">Sama</p></div>'}
      </div>
    </div>
    ` : ''}

    <button class="btn btn-secondary btn-block mt-6 animate-in animate-delay-4" id="btn-home">
      🏠 Kembali ke Beranda
    </button>

    <!-- Modal Cara Baca Radar -->
    <div class="modal-overlay" id="modal-radar" style="display:none">
      <div class="modal-content">
        <h3 class="mb-4">🎯 Cara Membaca Peta Emosi</h3>
        <p class="text-muted mb-4" style="font-size:var(--fs-sm)">Grafik radar punya 5 sisi. Semakin besar bentuknya, semakin sehat kondisimu di dimensi itu.</p>
        ${Object.values(DIMENSI_INFO).map(d => `
          <div style="padding:var(--sp-3) 0;border-bottom:1px solid var(--glass-border)">
            <strong style="font-size:var(--fs-sm)">${d.nama}</strong>
            <p class="text-muted" style="font-size:var(--fs-xs);margin-top:var(--sp-1);line-height:1.6">${d.arti}</p>
            <p style="font-size:var(--fs-xs);color:var(--zona-hijau);margin-top:4px">👆 Tinggi: ${d.tinggi}</p>
            <p style="font-size:var(--fs-xs);color:var(--zona-oranye)">👇 Rendah: ${d.rendah}</p>
          </div>
        `).join('')}
        <button class="btn btn-primary btn-block mt-6" id="close-radar-modal">Mengerti!</button>
      </div>
    </div>

    <!-- Modal Zona JWI -->
    <div class="modal-overlay" id="modal-zona" style="display:none">
      <div class="modal-content">
        <h3 class="mb-2">🗺️ Panduan Zona JWI</h3>
        <p class="text-muted mb-4" style="font-size:var(--fs-sm)">JWI (Jurnal Wellbeing Index) adalah angka 0–100 yang menggambarkan kondisi emosionalmu secara keseluruhan.</p>
        ${ZONA_INFO.map(z => `
          <div style="padding:var(--sp-3) 0;border-bottom:1px solid var(--glass-border)">
            <div class="flex items-center gap-2 mb-1">
              <span>${z.emoji}</span>
              <strong style="font-size:var(--fs-sm)">${z.label}</strong>
            </div>
            <p class="text-muted" style="font-size:var(--fs-xs);line-height:1.6">${z.arti}</p>
          </div>
        `).join('')}
        <button class="btn btn-primary btn-block mt-6" id="close-zona-modal">Mengerti!</button>
      </div>
    </div>

    <!-- Modal Distorsi Kognitif -->
    <div class="modal-overlay" id="modal-distorsi" style="display:none">
      <div class="modal-content">
        <h3 class="mb-2">🧠 Apa itu Distorsi Kognitif?</h3>
        <p class="text-muted mb-4" style="font-size:var(--fs-sm);line-height:1.7">Distorsi kognitif adalah pola pikir yang sedikit "melenceng" dari kenyataan. Semua orang punya, dan itu normal. Tapi mengenalinya bisa membantu kamu berpikir lebih seimbang.</p>
        <div style="padding:var(--sp-3) 0;border-bottom:1px solid var(--glass-border)">
          <strong style="font-size:var(--fs-sm)">🔄 All-or-Nothing</strong>
          <p class="text-muted" style="font-size:var(--fs-xs);margin-top:4px">Berpikir dalam dua kutub: "Aku selalu gagal" atau "Tidak pernah berhasil". Padahal kenyataannya ada di tengah.</p>
        </div>
        <div style="padding:var(--sp-3) 0;border-bottom:1px solid var(--glass-border)">
          <strong style="font-size:var(--fs-sm)">💥 Catastrophizing</strong>
          <p class="text-muted" style="font-size:var(--fs-xs);margin-top:4px">Membayangkan skenario terburuk: "Kalau gagal, hidupku hancur."</p>
        </div>
        <div style="padding:var(--sp-3) 0;border-bottom:1px solid var(--glass-border)">
          <strong style="font-size:var(--fs-sm)">🔮 Mind Reading</strong>
          <p class="text-muted" style="font-size:var(--fs-xs);margin-top:4px">Menebak pikiran orang lain tanpa bukti: "Pasti dia benci aku."</p>
        </div>
        <div style="padding:var(--sp-3) 0">
          <strong style="font-size:var(--fs-sm)">📋 Should Statements</strong>
          <p class="text-muted" style="font-size:var(--fs-xs);margin-top:4px">Membebani diri dengan "harusnya": "Aku harusnya lebih kuat dari ini."</p>
        </div>
        <button class="btn btn-primary btn-block mt-6" id="close-distorsi-modal">Mengerti!</button>
      </div>
    </div>
  `;

  setTimeout(() => {
    el.querySelector('#ref-back')?.addEventListener('click', () => navigate('home'));
    el.querySelector('#btn-home')?.addEventListener('click', () => navigate('home'));

    // Modal handlers
    const openModal = (id) => { const m = el.querySelector(id); if(m) m.style.display='flex'; };
    const closeModal = (id) => { const m = el.querySelector(id); if(m) m.style.display='none'; };

    el.querySelector('#btn-radar-info')?.addEventListener('click', () => openModal('#modal-radar'));
    el.querySelector('#btn-zona-guide')?.addEventListener('click', () => openModal('#modal-zona'));
    el.querySelector('#btn-distorsi-info')?.addEventListener('click', () => openModal('#modal-distorsi'));
    el.querySelector('#close-radar-modal')?.addEventListener('click', () => closeModal('#modal-radar'));
    el.querySelector('#close-zona-modal')?.addEventListener('click', () => closeModal('#modal-zona'));
    el.querySelector('#close-distorsi-modal')?.addEventListener('click', () => closeModal('#modal-distorsi'));

    // Close modal on overlay click
    el.querySelectorAll('.modal-overlay').forEach(m => {
      m.addEventListener('click', (e) => { if (e.target === m) m.style.display = 'none'; });
    });

    // Radar chart
    destroyChart(radarChart);
    const canvas = el.querySelector('#radar-chart');
    if (canvas) {
      const current = [
        normalize(a.valensi, -1, 1), normalizeArousal(a.arousal),
        normalize(a.dominance, 0, 5), (1 - a.cdi) * 100,
        normalize(a.social, -1, 1),
      ];
      radarChart = createRadarChart(canvas, current, prevRadar);
    }
  }, 100);

  return el;
}

function jwi_bahasa(zona) {
  const map = { hijau: 'Kondisi Baik', kuning: 'Cukup Baik', oranye: 'Perlu Perhatian', merah: 'Sedang Berat', kritis: 'Butuh Bantuan' };
  return map[zona] || zona;
}

function jwi_penjelasan(zona) {
  const map = {
    hijau: 'Secara keseluruhan kamu dalam kondisi emosional yang sehat. Pertahankan kebiasaan positifmu!',
    kuning: 'Kamu berfungsi dengan baik hari ini. Ada beberapa hal yang bisa ditingkatkan.',
    oranye: 'Hari ini cukup menantang secara emosional. Itu wajar — coba cari satu hal kecil yang bisa membantumu.',
    merah: 'Kamu sedang menanggung beban yang cukup berat. Kamu tidak harus melewatinya sendirian.',
    kritis: 'Kondisimu membutuhkan perhatian segera. Tolong pertimbangkan menghubungi bantuan profesional.',
  };
  return map[zona] || '';
}

function normalize(val, min, max) { return Math.round(((val - min) / (max - min)) * 100); }
function normalizeArousal(val) { return Math.round(100 * Math.exp(-Math.pow(val - 2.8, 2) / 8)); }

function formatDistortionName(type) {
  const names = {
    all_or_nothing: 'Pikiran Hitam-Putih',
    catastrophizing: 'Bayangan Terburuk',
    mind_reading: 'Menebak Pikiran Orang',
    personalization: 'Menyalahkan Diri',
    emotional_reasoning: 'Perasaan = Fakta',
    should_statements: 'Terlalu Menuntut Diri',
  };
  return names[type] || type;
}
