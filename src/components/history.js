// === JINGGA HISTORY ===
import { navigate, renderNav } from './app.js';
import { getAllEntries, deleteEntry } from '../data/storage.js';
import { getJWIZona } from '../engine/analyzer.js';
import { formatTanggal, formatWaktu, MOOD_EMOJI, escapeHtml } from '../utils/helpers.js';

export function renderHistory() {
  const el = document.createElement('div');
  el.className = 'screen-scroll';
  el.id = 'history-screen';

  const allEntries = getAllEntries();
  let filtered = [...allEntries];
  let activeFilter = 'all';

  function renderList() {
    const listEl = el.querySelector('#history-list');
    if (!listEl) return;
    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="text-center" style="padding:var(--sp-10)">
        <span style="font-size:2.5rem">📭</span>
        <p class="text-muted mt-4">Tidak ada entri ditemukan</p></div>`;
      return;
    }
    // Group by date
    const groups = {};
    filtered.forEach(e => {
      const key = new Date(e.createdAt).toDateString();
      if (!groups[key]) groups[key] = [];
      groups[key].push(e);
    });
    listEl.innerHTML = Object.entries(groups).map(([date, es]) => `
      <div class="history-group">
        <p class="history-date-header">${formatTanggal(new Date(date))}</p>
        ${es.map(entry => {
          const zona = entry.analysis ? getJWIZona(entry.analysis.jwi) : null;
          return `<div class="card history-entry-card" data-id="${entry.id}">
            <div class="flex items-center justify-between mb-2">
              <div class="flex items-center gap-2">
                <span style="font-size:1.3rem">${MOOD_EMOJI[(entry.moodPre||3)-1]}</span>
                <span class="text-muted" style="font-size:var(--fs-xs)">${formatWaktu(entry.createdAt)}</span>
                ${entry.tags?.map(t => `<span class="tag" style="font-size:10px;padding:1px 6px">#${t}</span>`).join('') || ''}
              </div>
              ${zona ? `<div class="jwi-badge" style="width:32px;height:32px;font-size:var(--fs-xs);background:${zona.bg};color:${zona.color}">${Math.round(entry.analysis.jwi)}</div>` : ''}
            </div>
            <p style="font-size:var(--fs-sm);color:var(--text-secondary);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${escapeHtml(entry.text)}</p>
            <div class="flex justify-between items-center mt-3">
              <span style="font-size:var(--fs-xs);color:var(--text-muted)">${entry.analysis?.wordCount || 0} kata</span>
              <div class="flex gap-2">
                <button class="btn btn-ghost btn-sm view-entry" data-id="${entry.id}" style="font-size:var(--fs-xs)">Lihat →</button>
                <button class="btn btn-ghost btn-sm delete-entry" data-id="${entry.id}" style="font-size:var(--fs-xs);color:var(--zona-merah)">Hapus</button>
              </div>
            </div>
          </div>`;
        }).join('')}
      </div>`).join('');

    // Bind events
    listEl.querySelectorAll('.view-entry').forEach(btn => {
      btn.addEventListener('click', (e) => { e.stopPropagation(); navigate('reflection', { entryId: btn.dataset.id }); });
    });
    listEl.querySelectorAll('.delete-entry').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (confirm('Hapus entri ini? Tindakan ini tidak bisa dibatalkan.')) {
          deleteEntry(btn.dataset.id);
          filtered = filtered.filter(e => e.id !== btn.dataset.id);
          renderList();
        }
      });
    });
  }

  el.innerHTML = `
    <div class="animate-in">
      <h1>📖 Riwayat</h1>
      <p class="text-muted mt-1">${allEntries.length} entri tersimpan</p>
    </div>
    <div class="filter-row mt-6 animate-in animate-delay-1">
      <button class="tag active" data-filter="all">Semua</button>
      <button class="tag" data-filter="hijau">🟢 Flourishing</button>
      <button class="tag" data-filter="kuning">🟡 Functioning</button>
      <button class="tag" data-filter="oranye">🟠 Struggling</button>
      <button class="tag" data-filter="merah">🔴 Distress</button>
    </div>
    <div id="history-list" class="mt-4 animate-in animate-delay-2"></div>`;

  setTimeout(() => {
    renderList();
    el.querySelectorAll('.filter-row .tag').forEach(btn => {
      btn.addEventListener('click', () => {
        el.querySelectorAll('.filter-row .tag').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeFilter = btn.dataset.filter;
        if (activeFilter === 'all') filtered = [...allEntries];
        else filtered = allEntries.filter(e => e.analysis && getJWIZona(e.analysis.jwi).zona === activeFilter);
        renderList();
      });
    });
    renderNav();
  }, 60);

  return el;
}
