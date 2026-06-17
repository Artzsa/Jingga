// === JINGGA PRE-WRITING CHECK-IN ===
import { navigate } from './app.js';
import { MOOD_EMOJI, MOOD_LABEL, ENERGY_LABEL, CONTEXT_TAGS, BODY_PARTS, generateId } from '../utils/helpers.js';

export function renderCheckin(data = {}) {
  const el = document.createElement('div');
  el.className = 'screen-scroll';
  el.id = 'checkin-screen';

  const state = {
    mood: 3,
    energy: 3,
    tags: [],
    bodyCheck: [],
    prompt: data.prompt || null,
  };

  el.innerHTML = `
    <div class="animate-in">
      <button class="btn btn-ghost mb-4" id="checkin-back">← Kembali</button>
      <h2>Bagaimana perasaanmu?</h2>
      <p class="text-muted">Sebelum menulis, mari cek kondisimu dulu</p>
    </div>

    <div class="mt-8 animate-in animate-delay-1">
      <h3>Mood</h3>
      <div class="mood-picker mt-4" id="mood-picker">
        ${MOOD_EMOJI.map((e, i) => `
          <button class="mood-option ${i === 2 ? 'active' : ''}" data-mood="${i+1}" title="${MOOD_LABEL[i]}">
            <span class="mood-emoji">${e}</span>
            <span class="mood-text">${MOOD_LABEL[i]}</span>
          </button>
        `).join('')}
      </div>
    </div>

    <div class="mt-8 animate-in animate-delay-2">
      <h3>Energi</h3>
      <div class="energy-slider mt-4">
        <input type="range" min="1" max="5" value="3" class="slider" id="energy-slider">
        <div class="flex justify-between">
          <span class="text-muted" style="font-size:var(--fs-xs)">😴 Rendah</span>
          <span class="energy-value" id="energy-value">${ENERGY_LABEL[2]}</span>
          <span class="text-muted" style="font-size:var(--fs-xs)">⚡ Tinggi</span>
        </div>
      </div>
    </div>

    <div class="mt-8 animate-in animate-delay-2">
      <h3>Apa yang mendominasi?</h3>
      <p class="text-muted" style="font-size:var(--fs-sm)">Pilih satu atau lebih</p>
      <div class="flex flex-wrap gap-2 mt-4" id="tag-picker">
        ${CONTEXT_TAGS.map(t => `
          <button class="tag" data-tag="${t.value}">${t.label}</button>
        `).join('')}
      </div>
    </div>

    <div class="mt-8 animate-in animate-delay-3">
      <h3>Body scan</h3>
      <p class="text-muted" style="font-size:var(--fs-sm)">Di mana kamu merasakannya?</p>
      <div class="flex flex-wrap gap-2 mt-4" id="body-picker">
        ${BODY_PARTS.map(b => `
          <button class="tag" data-body="${b.value}">${b.label}</button>
        `).join('')}
      </div>
    </div>

    <button class="btn btn-primary btn-lg btn-block mt-8 animate-in animate-delay-4" id="checkin-next">
      Lanjut Menulis ✍️
    </button>
  `;

  setTimeout(() => {
    // Back button
    el.querySelector('#checkin-back').addEventListener('click', () => navigate('home'));

    // Mood picker
    el.querySelectorAll('.mood-option').forEach(btn => {
      btn.addEventListener('click', () => {
        el.querySelectorAll('.mood-option').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.mood = parseInt(btn.dataset.mood);
      });
    });

    // Energy slider
    const slider = el.querySelector('#energy-slider');
    const energyVal = el.querySelector('#energy-value');
    slider.addEventListener('input', () => {
      state.energy = parseInt(slider.value);
      energyVal.textContent = ENERGY_LABEL[state.energy - 1];
    });

    // Tags
    el.querySelectorAll('#tag-picker .tag').forEach(tag => {
      tag.addEventListener('click', () => {
        tag.classList.toggle('active');
        const v = tag.dataset.tag;
        if (state.tags.includes(v)) state.tags = state.tags.filter(t => t !== v);
        else state.tags.push(v);
      });
    });

    // Body
    el.querySelectorAll('#body-picker .tag').forEach(tag => {
      tag.addEventListener('click', () => {
        tag.classList.toggle('active');
        const v = tag.dataset.body;
        if (state.bodyCheck.includes(v)) state.bodyCheck = state.bodyCheck.filter(t => t !== v);
        else state.bodyCheck.push(v);
      });
    });

    // Next
    el.querySelector('#checkin-next').addEventListener('click', () => {
      navigate('journal', {
        checkin: state,
        entryId: generateId(),
      });
    });
  }, 60);

  return el;
}
