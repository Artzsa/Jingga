// === JINGGA HOME SCREEN ===
import { navigate, renderNav } from './app.js';
import { getAllEntries, loadDemoData } from '../data/storage.js';
import { sapaan, getStreakDays, formatTanggal, MOOD_EMOJI, escapeHtml } from '../utils/helpers.js';
import { getJWIZona, pilihPrompt } from '../engine/analyzer.js';

export function renderHome() {
  const el = document.createElement('div');
  el.className = 'screen-scroll';
  el.id = 'home-screen';

  const greeting = sapaan();
  const entries = getAllEntries();
  const streak = getStreakDays(entries);
  const todayEntries = entries.filter(e => new Date(e.createdAt).toDateString() === new Date().toDateString());
  const hasWrittenToday = todayEntries.length > 0;
  const lastEntry = entries[0];
  const lastMoodMap = lastEntry?.analysis ? {
    valensi: lastEntry.analysis.valensi,
    cdi: lastEntry.analysis.cdi
  } : null;
  const prompt = pilihPrompt(lastMoodMap, null);

  el.innerHTML = `
    <div class="home-header animate-in">
      <div>
        <span style="font-size:2.5rem">${greeting.emoji}</span>
        <h1 class="mt-2">${greeting.sapa}</h1>
        <p class="text-muted">${greeting.subtitle}</p>
      </div>
    </div>

    <div class="home-grid">
    ${streak > 0 ? `
    <div class="streak-card card animate-in animate-delay-1">
      <div class="flex items-center gap-3">
        <span style="font-size:1.8rem">🔥</span>
        <div>
          <strong style="font-size:var(--fs-lg)">${streak} hari berturut-turut</strong>
          <p class="text-muted" style="font-size:var(--fs-sm)">Konsistensi adalah kunci</p>
        </div>
      </div>
    </div>
    ` : ''}

    ${hasWrittenToday ? `
    <div class="card animate-in animate-delay-1" style="border-left:3px solid var(--zona-hijau)">
      <div class="flex items-center gap-3">
        <span style="font-size:1.5rem">✅</span>
        <div>
          <strong>Kamu sudah menulis hari ini</strong>
          <p class="text-muted" style="font-size:var(--fs-sm)">${todayEntries.length} entri hari ini</p>
        </div>
      </div>
    </div>
    ` : ''}

    <div class="home-prompt card-glass animate-in animate-delay-2" id="home-prompt">
      <p class="text-muted" style="font-size:var(--fs-sm);margin-bottom:var(--sp-2)">💭 Prompt hari ini</p>
      <p style="font-style:italic;color:var(--text-primary);font-size:var(--fs-lg);line-height:1.5">"${prompt}"</p>
    </div>

    <button class="btn btn-primary btn-lg btn-block animate-in animate-delay-3" id="btn-write">
      ✍️ Mulai Menulis
    </button>
    </div>

    ${lastEntry ? `
    <div class="home-grid-full mt-6 animate-in animate-delay-4">
      <h3 class="mb-4">Entri Terakhir</h3>
      <div class="card last-entry-card" id="last-entry">
        <div class="flex items-center justify-between mb-2">
          <span class="text-muted" style="font-size:var(--fs-sm)">${formatTanggal(lastEntry.createdAt)}</span>
          <span style="font-size:1.3rem">${MOOD_EMOJI[lastEntry.moodPre - 1] || '😐'}</span>
        </div>
        <p class="text-muted" style="font-size:var(--fs-sm);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${escapeHtml(lastEntry.text)}</p>
        ${lastEntry.analysis ? `
        <div class="flex items-center gap-2 mt-3">
          <div class="jwi-badge" style="width:36px;height:36px;font-size:var(--fs-sm);background:${getJWIZona(lastEntry.analysis.jwi).bg};color:${getJWIZona(lastEntry.analysis.jwi).color}">
            ${Math.round(lastEntry.analysis.jwi)}
          </div>
          <span class="text-muted" style="font-size:var(--fs-sm)">${getJWIZona(lastEntry.analysis.jwi).label}</span>
        </div>
        ` : ''}
      </div>
    </div>
    ` : ''}

    ${entries.length === 0 ? `
    <div class="card mt-6 text-center animate-in animate-delay-3" style="padding:var(--sp-8)">
      <span style="font-size:3rem">📝</span>
      <p class="mt-4">Belum ada entri. Mulai menulis untuk melihat insight emosionalmu!</p>
      <button class="btn btn-secondary btn-sm mt-4" id="btn-demo">Muat Data Demo (30 hari)</button>
    </div>
    ` : ''}
  `;

  setTimeout(() => {
    el.querySelector('#btn-write')?.addEventListener('click', () => navigate('checkin'));
    el.querySelector('#last-entry')?.addEventListener('click', () => navigate('reflection', { entryId: lastEntry.id }));
    el.querySelector('#home-prompt')?.addEventListener('click', () => navigate('checkin', { prompt }));
    el.querySelector('#btn-demo')?.addEventListener('click', () => {
      loadDemoData();
      navigate('home');
    });
    renderNav();
  }, 60);

  return el;
}
