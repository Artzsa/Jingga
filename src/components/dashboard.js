// === JINGGA DASHBOARD ===
import { navigate, renderNav } from './app.js';
import { getEntriesRange } from '../data/storage.js';
import { getJWIZona } from '../engine/analyzer.js';
import { formatTanggalPendek } from '../utils/helpers.js';
import { createTrendChart, createValenceChart, createRadarChart, destroyChart } from '../utils/charts.js';

let charts = [];

export function renderDashboard() {
  const el = document.createElement('div');
  el.className = 'screen-scroll';
  el.id = 'dashboard-screen';
  const entries = getEntriesRange(30).reverse();

  if (entries.length < 2) {
    el.innerHTML = `<div class="animate-in"><h1>📊 Tren</h1><p class="text-muted mt-2">Dashboard insight emosionalmu</p></div>
      <div class="card mt-8 text-center animate-in animate-delay-1" style="padding:var(--sp-10)">
        <span style="font-size:3rem">📝</span><h3 class="mt-4">Butuh lebih banyak data</h3>
        <p class="text-muted mt-2">Tulis minimal 2 entri untuk melihat tren emosionalmu</p>
        <button class="btn btn-primary mt-6" id="dash-write">✍️ Mulai Menulis</button></div>`;
    setTimeout(() => { el.querySelector('#dash-write')?.addEventListener('click', () => navigate('checkin')); renderNav(); }, 60);
    return el;
  }

  const jwiScores = entries.map(e => e.analysis?.jwi || 0);
  const jwiLabels = entries.map(e => formatTanggalPendek(e.createdAt));
  const zonaColors = entries.map(e => getJWIZona(e.analysis?.jwi || 0).color);
  const valensiData = entries.map(e => e.analysis?.valensi || 0);
  const avgJWI = jwiScores.reduce((a,b)=>a+b,0)/jwiScores.length;
  const avgZona = getJWIZona(avgJWI);
  const trend = jwiScores[jwiScores.length-1] - (jwiScores.length>=2 ? jwiScores[jwiScores.length-2] : jwiScores[jwiScores.length-1]);

  const thisWeek = entries.slice(-7), lastWeek = entries.slice(-14,-7);
  const hitungRadar = (arr) => [
    rataRata(arr.map(e=>normalize(e.analysis?.valensi||0,-1,1))), rataRata(arr.map(e=>normalizeArousal(e.analysis?.arousal||2.5))),
    rataRata(arr.map(e=>normalize(e.analysis?.dominance||2.5,0,5))), rataRata(arr.map(e=>(1-(e.analysis?.cdi||0))*100)),
    rataRata(arr.map(e=>normalize(e.analysis?.social||0,-1,1)))];
  const thisWeekRadar = thisWeek.length>0 ? hitungRadar(thisWeek) : [50,50,50,50,50];
  const lastWeekRadar = lastWeek.length>0 ? hitungRadar(lastWeek) : null;

  const tagFreq = {};
  entries.forEach(e=>(e.tags||[]).forEach(t=>{tagFreq[t]=(tagFreq[t]||0)+1}));
  const topTags = Object.entries(tagFreq).sort((a,b)=>b[1]-a[1]).slice(0,5);

  // Insights bahasa Indonesia
  const insights = [];
  if(trend>10) insights.push({e:'📈',t:'Kondisi emosionalmu membaik dibanding sebelumnya. Apa yang kamu lakukan akhir-akhir ini yang terasa membantu?'});
  else if(trend<-10) insights.push({e:'📉',t:'Ada penurunan kondisi emosional belakangan ini. Perhatikan apa yang mungkin berubah dalam rutinitasmu.'});
  if(avgJWI>=70) insights.push({e:'🌟',t:'Rata-rata kondisimu dalam 30 hari ini cukup baik. Pertahankan kebiasaan positifmu!'});
  else if(avgJWI<40) insights.push({e:'💛',t:'Kamu sedang dalam masa yang cukup berat belakangan ini. Kamu tidak harus melewatinya sendirian.'});
  const distorsiCount = entries.filter(e=>e.analysis?.distortions?.length>0).length;
  if(distorsiCount>entries.length*0.5) insights.push({e:'🧠',t:`Pola pikir yang mendistorsi muncul cukup sering (${distorsiCount} dari ${entries.length} entri). Coba latihan reframing — tanya diri sendiri: "Apakah ini benar-benar selalu begitu?"`});
  const rataSosial = rataRata(entries.map(e=>e.analysis?.social||0));
  if(rataSosial < -0.3) insights.push({e:'🤝',t:'Kamu cenderung merasa kurang terhubung dengan orang lain. Mungkin saatnya reconnect dengan satu orang yang kamu percaya.'});

  // Tren kata: lebih baik atau tidak?
  const trendLabel = trend > 5 ? '↑ Membaik' : trend < -5 ? '↓ Menurun' : '→ Stabil';
  const trendColor = trend > 5 ? 'var(--zona-hijau)' : trend < -5 ? 'var(--zona-merah)' : 'var(--zona-kuning)';

  el.innerHTML = `
    <div class="animate-in">
      <h1>📊 Tren Emosiku</h1>
      <p class="text-muted mt-1">${entries.length} entri dalam 30 hari terakhir</p>
    </div>

    <!-- Zona rata-rata -->
    <div class="card mt-4 animate-in animate-delay-1" style="background:${getJWIZona(avgJWI).bg};border-color:${getJWIZona(avgJWI).color}30">
      <div class="flex items-center justify-between">
        <div>
          <p class="text-muted" style="font-size:var(--fs-xs)">Rata-rata kondisimu 30 hari ini</p>
          <div class="flex items-center gap-2 mt-1">
            <span style="font-size:1.8rem;font-family:var(--font-heading);font-weight:700;color:${avgZona.color}">${Math.round(avgJWI)}</span>
            <span style="color:${avgZona.color};font-weight:600">${avgZona.emoji} ${jwiBahasa(avgZona.zona)}</span>
          </div>
        </div>
        <div class="text-center">
          <span style="font-size:1.2rem;font-weight:700;color:${trendColor}">${trendLabel}</span>
          <p class="text-muted" style="font-size:var(--fs-xs)">dari kemarin</p>
        </div>
      </div>
    </div>

    <!-- Stats Grid -->
    <div class="stats-grid mt-4 animate-in animate-delay-1">
      <div class="stat-card">
        <span class="stat-value" style="color:var(--zona-hijau)">${Math.round(Math.max(...jwiScores))}</span>
        <span class="stat-label">Hari Terbaik</span>
      </div>
      <div class="stat-card">
        <span class="stat-value" style="color:var(--zona-merah)">${Math.round(Math.min(...jwiScores))}</span>
        <span class="stat-label">Hari Terberat</span>
      </div>
      <div class="stat-card">
        <span class="stat-value">${entries.length}</span>
        <span class="stat-label">Total Entri</span>
      </div>
      <div class="stat-card">
        <span class="stat-value">${Math.round(jwiScores.filter(s=>s>=60).length/jwiScores.length*100)}%</span>
        <span class="stat-label">Hari Baik</span>
      </div>
    </div>

    <!-- JWI Trend Chart -->
    <div class="card mt-6 animate-in animate-delay-1">
      <div class="flex items-center justify-between mb-1">
        <h3>📈 Grafik Kondisi Emosi</h3>
        <button class="info-btn" id="btn-tren-info">❓ Cara baca</button>
      </div>
      <p class="text-muted mb-4" style="font-size:var(--fs-xs)">30 hari terakhir · skor 0–100</p>
      <!-- Zona legend -->
      <div class="zona-mini-legend mb-3">
        <span style="color:var(--zona-hijau)">🟢 ≥80 Baik</span>
        <span style="color:var(--zona-kuning)">🟡 60–79 Oke</span>
        <span style="color:var(--zona-oranye)">🟠 40–59 Berat</span>
        <span style="color:var(--zona-merah)">🔴 &lt;40 Kritis</span>
      </div>
      <div style="height:220px"><canvas id="trend-chart"></canvas></div>
    </div>

    <div class="dash-charts">
    <!-- Valence Chart -->
    <div class="card mt-4 animate-in animate-delay-2">
      <div class="flex items-center justify-between mb-1">
        <h3>😊 Grafik Perasaan Harian</h3>
        <button class="info-btn" id="btn-valensi-info">❓ Cara baca</button>
      </div>
      <p class="text-muted mb-4" style="font-size:var(--fs-xs)">Batang ke atas = perasaan positif · ke bawah = negatif</p>
      <div style="height:180px"><canvas id="valence-chart"></canvas></div>
    </div>

    <!-- Radar Comparison -->
    <div class="card mt-4 animate-in animate-delay-2">
      <div class="flex items-center justify-between mb-1">
        <h3>🎯 5 Dimensi Emosi</h3>
        <button class="info-btn" id="btn-radar-dash-info">❓ Cara baca</button>
      </div>
      <p class="text-muted mb-3" style="font-size:var(--fs-xs)">
        ${lastWeekRadar ? 'Oranye = minggu ini · Abu-abu putus-putus = minggu lalu' : 'Rata-rata 7 hari terakhir'}
      </p>
      <div style="height:260px"><canvas id="compare-radar"></canvas></div>
      <!-- Penjelasan 5 dimensi ringkas -->
      <div class="dim-legend mt-4">
        <div class="dim-legend-item"><span>😊</span><span>Perasaan</span></div>
        <div class="dim-legend-item"><span>⚡</span><span>Energi</span></div>
        <div class="dim-legend-item"><span>🦁</span><span>Kendali</span></div>
        <div class="dim-legend-item"><span>🧠</span><span>Pola Pikir</span></div>
        <div class="dim-legend-item"><span>🤝</span><span>Koneksi</span></div>
      </div>
    </div>
    </div>

    <!-- 5 Dimension Progress Bars -->
    <div class="card mt-4 animate-in animate-delay-2">
      <div class="flex items-center gap-2 mb-4">
        <h3>📊 Rata-rata 5 Dimensi</h3>
        <span class="text-muted" style="font-size:var(--fs-xs)">7 hari terakhir</span>
      </div>
      ${renderDimBars(thisWeekRadar || [50,50,50,50,50])}
    </div>

    <!-- Insights -->
    ${insights.length>0?`
    <div class="card mt-4 animate-in animate-delay-3" style="border-left:3px solid var(--jingga-400)">
      <h3 class="mb-4">💡 Insight Untukmu</h3>
      ${insights.map(i=>`
        <div class="insight-item">
          <span>${i.e}</span>
          <p style="font-size:var(--fs-sm);color:var(--text-secondary);line-height:1.7">${i.t}</p>
        </div>`).join('')}
    </div>` : ''}

    <!-- Top Tags -->
    ${topTags.length>0?`
    <div class="card mt-4 animate-in animate-delay-3">
      <h3 class="mb-1">🏷️ Yang Sering Muncul</h3>
      <p class="text-muted mb-4" style="font-size:var(--fs-xs)">Konteks yang paling sering memengaruhi perasaanmu</p>
      ${topTags.map(([t,c])=>`
        <div class="flex items-center justify-between" style="padding:var(--sp-2) 0;border-bottom:1px solid var(--glass-border)">
          <span class="text-muted">#${t}</span>
          <span style="font-size:var(--fs-sm)">${c} kali</span>
        </div>`).join('')}
    </div>` : ''}

    <!-- Modal Cara Baca Tren -->
    <div class="modal-overlay" id="modal-tren" style="display:none">
      <div class="modal-content">
        <h3 class="mb-3">📈 Cara Membaca Grafik Kondisi</h3>
        <p class="text-muted" style="font-size:var(--fs-sm);line-height:1.7">Grafik ini menampilkan <strong>skor kondisi emosionalmu (JWI)</strong> dari 0 hingga 100 setiap hari kamu menulis.</p>
        <div class="card mt-4" style="background:var(--bg-elevated)">
          <p style="font-size:var(--fs-sm);line-height:1.8">
            🟢 <strong>80–100</strong> → Kondisi emosional sangat baik<br>
            🟡 <strong>60–79</strong> → Berfungsi dengan baik<br>
            🟠 <strong>40–59</strong> → Sedang berjuang<br>
            🔴 <strong>0–39</strong> → Dalam tekanan berat
          </p>
        </div>
        <p class="text-muted mt-4" style="font-size:var(--fs-sm);line-height:1.7">Titik-titik berwarna menunjukkan zona kamu di hari itu. Garis yang naik berarti kondisimu membaik.</p>
        <button class="btn btn-primary btn-block mt-6" id="close-modal-tren">Mengerti!</button>
      </div>
    </div>

    <!-- Modal Cara Baca Valensi -->
    <div class="modal-overlay" id="modal-valensi" style="display:none">
      <div class="modal-content">
        <h3 class="mb-3">😊 Cara Membaca Grafik Perasaan</h3>
        <p class="text-muted" style="font-size:var(--fs-sm);line-height:1.7">Grafik ini menampilkan <strong>apakah kata-kata dalam tulisanmu lebih positif atau negatif</strong> di setiap hari.</p>
        <div class="card mt-4" style="background:var(--bg-elevated)">
          <p style="font-size:var(--fs-sm);line-height:1.8">
            💚 <strong>Batang ke atas (hijau)</strong> → Tulisanmu banyak kata positif<br>
            🟡 <strong>Batang kecil (kuning)</strong> → Campuran, netral<br>
            🔴 <strong>Batang ke bawah (merah)</strong> → Tulisanmu banyak kata negatif/berat
          </p>
        </div>
        <p class="text-muted mt-4" style="font-size:var(--fs-sm);line-height:1.7">Ini bukan penilaian — hari berat pun boleh diungkapkan. Justru itulah fungsi jurnal ini.</p>
        <button class="btn btn-primary btn-block mt-6" id="close-modal-valensi">Mengerti!</button>
      </div>
    </div>

    <!-- Modal Cara Baca Radar Dashboard -->
    <div class="modal-overlay" id="modal-radar-dash" style="display:none">
      <div class="modal-content">
        <h3 class="mb-3">🎯 Cara Membaca Grafik 5 Dimensi</h3>
        <p class="text-muted" style="font-size:var(--fs-sm);line-height:1.7">Grafik berbentuk jaring laba-laba ini menunjukkan <strong>rata-rata 5 aspek kondisi emosionalmu</strong> dalam seminggu terakhir.</p>
        <p class="text-muted mt-3" style="font-size:var(--fs-sm);line-height:1.7"><strong>Semakin luas bentuknya → semakin sehat secara keseluruhan.</strong></p>
        <div class="card mt-4" style="background:var(--bg-elevated)">
          <p style="font-size:var(--fs-sm);line-height:1.9">
            😊 <strong>Perasaan</strong> — positif atau negatif<br>
            ⚡ <strong>Energi</strong> — intensitas emosi<br>
            🦁 <strong>Kendali</strong> — rasa berdaya<br>
            🧠 <strong>Pola Pikir</strong> — sehat atau terdistorsi<br>
            🤝 <strong>Koneksi</strong> — rasa terhubung dengan orang lain
          </p>
        </div>
        <p class="text-muted mt-3" style="font-size:var(--fs-sm)">Garis putus-putus = minggu lalu, untuk perbandingan.</p>
        <button class="btn btn-primary btn-block mt-6" id="close-modal-radar-dash">Mengerti!</button>
      </div>
    </div>
  `;

  setTimeout(() => {
    charts.forEach(c=>destroyChart(c)); charts=[];
    const trendChartEl = el.querySelector('#trend-chart'); if(trendChartEl) charts.push(createTrendChart(trendChartEl,jwiLabels,jwiScores,zonaColors));
    const valenceChartEl = el.querySelector('#valence-chart'); if(valenceChartEl) charts.push(createValenceChart(valenceChartEl,jwiLabels,valensiData));
    const radarChartEl = el.querySelector('#compare-radar'); if(radarChartEl) charts.push(createRadarChart(radarChartEl,thisWeekRadar,lastWeekRadar));

    // Modal helpers
    const openModal = (id) => { const elModal = el.querySelector(id); if(elModal) elModal.style.display='flex'; };
    const closeModal = (id) => { const elModal = el.querySelector(id); if(elModal) elModal.style.display='none'; };
    el.querySelector('#btn-tren-info')?.addEventListener('click', ()=>openModal('#modal-tren'));
    el.querySelector('#btn-valensi-info')?.addEventListener('click', ()=>openModal('#modal-valensi'));
    el.querySelector('#btn-radar-dash-info')?.addEventListener('click', ()=>openModal('#modal-radar-dash'));
    el.querySelector('#close-modal-tren')?.addEventListener('click', ()=>closeModal('#modal-tren'));
    el.querySelector('#close-modal-valensi')?.addEventListener('click', ()=>closeModal('#modal-valensi'));
    el.querySelector('#close-modal-radar-dash')?.addEventListener('click', ()=>closeModal('#modal-radar-dash'));
    el.querySelectorAll('.modal-overlay').forEach(m => {
      m.addEventListener('click', (e) => { if(e.target===m) m.style.display='none'; });
    });

    renderNav();
  }, 150);
  return el;
}

function jwiBahasa(zona) {
  const map={hijau:'Kondisi Baik',kuning:'Cukup Baik',oranye:'Perlu Perhatian',merah:'Sedang Berat',kritis:'Butuh Bantuan'};
  return map[zona]||zona;
}
function normalize(val,min,max){return Math.round(((val-min)/(max-min))*100)}
function normalizeArousal(val){return Math.round(100*Math.exp(-Math.pow(val-2.8,2)/8))}
function rataRata(arr){return arr.length>0?arr.reduce((x,y)=>x+y,0)/arr.length:50}

function renderDimBars(data) {
  const dims = [
    { icon:'😊', label:'Perasaan', value:data[0], color:'var(--dim-valensi)' },
    { icon:'⚡', label:'Energi',    value:data[1], color:'var(--dim-arousal)' },
    { icon:'🦁', label:'Kendali',   value:data[2], color:'var(--dim-dominance)' },
    { icon:'🧠', label:'Pola Pikir',value:data[3], color:'var(--dim-kognitif)' },
    { icon:'🤝', label:'Koneksi',   value:data[4], color:'var(--dim-sosial)' },
  ];
  return dims.map(d => `
    <div class="dim-progress">
      <span class="dim-progress-icon">${d.icon}</span>
      <span class="dim-progress-label">${d.label}</span>
      <div class="dim-progress-track">
        <div class="dim-progress-fill" style="width:${d.value}%;background:${d.color}"></div>
      </div>
      <span class="dim-progress-value">${d.value}</span>
    </div>
  `).join('');
}
