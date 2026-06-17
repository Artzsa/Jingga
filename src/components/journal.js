// === JINGGA JOURNAL WRITING ===
import { navigate } from './app.js';
import { saveEntry } from '../data/storage.js';
import { analyzeEntry } from '../engine/analyzer.js';
import { pilihPrompt } from '../engine/analyzer.js';
import { debounce, MOOD_EMOJI, MOOD_LABEL } from '../utils/helpers.js';

export function renderJournal(data = {}) {
  const el = document.createElement('div');
  el.className = 'screen-scroll';
  el.id = 'journal-screen';

  const checkin = data.checkin || { mood: 3, energy: 3, tags: [], bodyCheck: [] };
  const entryId = data.entryId;
  const isGuided = !!checkin.prompt;
  const prompt = checkin.prompt || pilihPrompt(null, null);

  el.innerHTML = `
    <div class="journal-header animate-in">
      <div class="flex items-center justify-between">
        <button class="btn btn-ghost" id="journal-back">← Kembali</button>
        <div class="flex items-center gap-2">
          <span class="text-muted" id="word-count" style="font-size:var(--fs-sm)">0 kata</span>
          <span class="text-muted">|</span>
          <span id="autosave-status" class="text-muted" style="font-size:var(--fs-sm)">—</span>
        </div>
      </div>
    </div>

    <div class="journal-prompt card-glass mt-4 animate-in animate-delay-1" id="journal-prompt-card">
      <p class="text-muted" style="font-size:var(--fs-xs);margin-bottom:var(--sp-1)">💭 ${isGuided ? 'Prompt yang kamu pilih' : 'Prompt untukmu'}</p>
      <p style="font-style:italic;color:var(--jingga-300);font-size:var(--fs-base);line-height:1.5">"${prompt}"</p>
      <button class="btn btn-ghost" style="font-size:var(--fs-xs);margin-top:var(--sp-2);padding:var(--sp-1) var(--sp-2)" id="change-prompt">🔄 Ganti prompt</button>
    </div>

    <div class="journal-writing mt-4 animate-in animate-delay-2">
      <textarea 
        id="journal-textarea" 
        placeholder="Tulis apa yang ada di pikiran dan hatimu... Tidak perlu rapi, tidak perlu panjang. Cukup jujur."
        autofocus
        spellcheck="false"
        autocomplete="off"
      ></textarea>
    </div>

    <!-- Live analysis preview -->
    <div id="live-analysis-container" style="display:none" class="mt-4 animate-in animate-delay-3"></div>

    <div class="journal-actions mt-6 animate-in animate-delay-3">
      <button class="btn btn-primary btn-lg btn-block" id="btn-finish" disabled>
        ✨ Selesai Menulis
      </button>
      <p class="text-muted text-center mt-2" style="font-size:var(--fs-xs)" id="min-hint">Minimal 10 kata untuk analisis yang baik</p>
    </div>
  `;

  let draft = '';
  let wordCount = 0;
  let analysisTimer = null;

  const autoSave = debounce(() => {
    const status = el.querySelector('#autosave-status');
    if (status) { status.textContent = '✓ tersimpan'; setTimeout(() => { if (status) status.textContent = '—'; }, 2000); }
  }, 1500);

  function updateLiveAnalysis(text) {
    const container = el.querySelector('#live-analysis-container');
    if (!container) return;
    const wc = text.trim().split(/\s+/).filter(Boolean).length;
    if (wc < 5) { container.style.display = 'none'; return; }
    container.style.display = '';

    const analysis = analyzeEntry(text);
    const a = analysis;

    const dims = [
      { icon:'😊', label:'Perasaan', value:normalize(a.valensi,-1,1), color:'var(--dim-valensi)' },
      { icon:'⚡', label:'Energi', value:normalizeArousal(a.arousal), color:'var(--dim-arousal)' },
      { icon:'🦁', label:'Kendali', value:normalize(a.dominance,0,5), color:'var(--dim-dominance)' },
      { icon:'🧠', label:'Pola Pikir', value:(1-a.cdi)*100, color:'var(--dim-kognitif)' },
      { icon:'🤝', label:'Koneksi', value:normalize(a.social,-1,1), color:'var(--dim-sosial)' },
    ];

    container.innerHTML = `
      <div class="live-analysis">
        <div class="live-analysis-header">
          <span>🧠</span>
          Analisis Real-time
        </div>
        <div class="live-analysis-body">
          ${dims.map(d => `
            <div class="dim-progress">
              <span class="dim-progress-icon">${d.icon}</span>
              <span class="dim-progress-label">${d.label}</span>
              <div class="dim-progress-track">
                <div class="dim-progress-fill" style="width:${d.value}%;background:${d.color}"></div>
              </div>
              <span class="dim-progress-value">${Math.round(d.value)}</span>
            </div>
          `).join('')}
          ${a.profil ? `<div class="live-analysis-insight">💡 ${a.profil}</div>` : ''}
        </div>
      </div>
    `;
  }

  function normalize(val, mn, mx) { return Math.round(((val-mn)/(mx-mn))*100); }
  function normalizeArousal(val) { return Math.round(100*Math.exp(-Math.pow(val-2.8,2)/8)); }

  setTimeout(() => {
    const textarea = el.querySelector('#journal-textarea');
    const wcEl = el.querySelector('#word-count');
    const finishBtn = el.querySelector('#btn-finish');
    const hintEl = el.querySelector('#min-hint');

    if (!textarea) return;

    // Auto-resize textarea
    textarea.addEventListener('input', () => {
      textarea.style.height = 'auto';
      textarea.style.height = textarea.scrollHeight + 'px';

      draft = textarea.value;
      wordCount = draft.trim().split(/\s+/).filter(Boolean).length;
      wcEl.textContent = `${wordCount} kata`;

      finishBtn.disabled = wordCount < 3;
      hintEl.style.display = wordCount >= 10 ? 'none' : '';

      autoSave();

      clearTimeout(analysisTimer);
      analysisTimer = setTimeout(() => updateLiveAnalysis(draft), 400);
    });

    // Initial analysis on focus
    textarea.addEventListener('focus', () => {
      if (draft.trim().split(/\s+/).filter(Boolean).length >= 5) updateLiveAnalysis(draft);
    });

    // Focus textarea
    setTimeout(() => textarea.focus(), 300);

    // Change prompt
    el.querySelector('#change-prompt')?.addEventListener('click', () => {
      const newPrompt = pilihPrompt(null, null);
      const promptP = el.querySelector('#journal-prompt-card p:nth-child(2)');
      if (promptP) promptP.textContent = `"${newPrompt}"`;
    });

    // Back
    el.querySelector('#journal-back').addEventListener('click', () => {
      if (draft.trim().length > 0) {
        if (!confirm('Tulisanmu belum disimpan. Yakin mau kembali?')) return;
      }
      navigate('checkin');
    });

    // Finish
    finishBtn.addEventListener('click', () => {
      if (wordCount < 3) return;

      // Run analysis
      const analysis = analyzeEntry(draft);

      const entry = {
        id: entryId,
        text: draft,
        moodPre: checkin.mood,
        moodPost: null,
        energy: checkin.energy,
        tags: checkin.tags,
        bodyCheck: checkin.bodyCheck,
        analysis,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // Check for crisis
      if (analysis.redFlags && analysis.redFlags.level >= 4) {
        saveEntry(entry);
        navigate('crisis', { entry });
        return;
      }

      // Show post-writing (mood post)
      showPostWriting(el, entry);
    });
  }, 60);

  return el;
}

function showPostWriting(parentEl, entry) {
  parentEl.innerHTML = `
    <div class="screen" style="align-items:center;justify-content:center;text-align:center">
      <div class="animate-in">
        <div style="font-size:3.5rem;animation:breathe 3s ease-in-out infinite">💛</div>
        <h2 class="mt-6">Terima kasih sudah menulis</h2>
        <p class="text-muted mt-2">Setiap kata adalah langkah kecil untuk lebih mengenal dirimu.</p>
      </div>

      <div class="mt-8 animate-in animate-delay-2">
        <h3>Bagaimana perasaanmu sekarang?</h3>
        <p class="text-muted" style="font-size:var(--fs-sm)">Setelah menulis</p>
        <div class="mood-picker mt-4" id="post-mood-picker">
          ${MOOD_EMOJI.map((e, i) => `
            <button class="mood-option ${i + 1 === entry.moodPre ? 'active' : ''}" data-mood="${i+1}" title="${MOOD_LABEL[i]}">
              <span class="mood-emoji">${e}</span>
            </button>
          `).join('')}
        </div>
      </div>

      <div class="flex flex-col gap-3 mt-8 w-full animate-in animate-delay-3">
        <button class="btn btn-primary btn-lg btn-block" id="btn-see-reflection">🔍 Lihat Refleksi</button>
        <button class="btn btn-secondary btn-block" id="btn-done">Cukup untuk hari ini</button>
      </div>
    </div>
  `;

  let moodPost = entry.moodPre;

  setTimeout(() => {
    parentEl.querySelectorAll('#post-mood-picker .mood-option').forEach(btn => {
      btn.addEventListener('click', () => {
        parentEl.querySelectorAll('#post-mood-picker .mood-option').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        moodPost = parseInt(btn.dataset.mood);
      });
    });

    const finalize = () => {
      entry.moodPost = moodPost;
      saveEntry(entry);
    };

    parentEl.querySelector('#btn-see-reflection')?.addEventListener('click', () => {
      finalize();
      navigate('reflection', { entryId: entry.id });
    });

    parentEl.querySelector('#btn-done')?.addEventListener('click', () => {
      finalize();
      navigate('home');
    });
  }, 60);
}
