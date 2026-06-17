// === JINGGA CRISIS INTERVENTION ===
import { navigate } from './app.js';

export function renderCrisis(data = {}) {
  const el = document.createElement('div');
  el.className = 'screen';
  el.id = 'crisis-screen';
  el.style.background = 'linear-gradient(180deg, #1a0a0a 0%, var(--bg-primary) 100%)';

  const level = data.entry?.analysis?.redFlags?.level || 4;
  const isUrgent = level >= 4;

  el.innerHTML = `
    <div class="crisis-container animate-in">
      <div class="crisis-header">
        <div class="crisis-icon">${isUrgent ? '🆘' : '💛'}</div>
        <h2 class="mt-4">${isUrgent ? 'Aku di sini bersamamu' : 'Kamu tidak sendirian'}</h2>
        <p class="text-muted mt-3" style="line-height:1.8;font-size:var(--fs-lg)">
          ${isUrgent
            ? 'Terima kasih sudah menulis ini. Butuh keberanian yang besar. Tolong hubungi salah satu dari yang ada di bawah ini — ada orang yang peduli padamu.'
            : 'Aku melihat kamu sedang dalam masa yang berat. Kamu tidak harus menanggung ini sendirian.'}
        </p>
      </div>

      <div class="crisis-hotlines mt-8 animate-in animate-delay-1">
        <h3 class="mb-4">📞 Hubungi Sekarang</h3>
        <a href="tel:119" class="hotline-card" id="hotline-119">
          <div class="hotline-info">
            <strong>Into The Light Indonesia</strong>
            <span class="text-muted">Layanan kesehatan jiwa 24 jam</span>
          </div>
          <span class="hotline-num">119 ext 8</span>
        </a>
        <a href="tel:1500454" class="hotline-card" id="hotline-sejiwa">
          <div class="hotline-info">
            <strong>SEJIWA</strong>
            <span class="text-muted">Yayasan Pulih — konseling gratis</span>
          </div>
          <span class="hotline-num">119</span>
        </a>
        <a href="tel:02178909588" class="hotline-card" id="hotline-yayasan">
          <div class="hotline-info">
            <strong>Yayasan Pulih</strong>
            <span class="text-muted">Senin–Jumat 09.00–17.00</span>
          </div>
          <span class="hotline-num">021-788-42580</span>
        </a>
        <a href="https://www.halodoc.com/kesehatan-mental" target="_blank" class="hotline-card" id="hotline-halodoc">
          <div class="hotline-info">
            <strong>Halodoc Chat Psikolog</strong>
            <span class="text-muted">Chat dengan psikolog online</span>
          </div>
          <span class="hotline-num">→</span>
        </a>
      </div>

      <div class="card mt-6 animate-in animate-delay-2" style="background:rgba(239,68,68,0.05);border-color:rgba(239,68,68,0.2)">
        <p style="font-size:var(--fs-sm);line-height:1.8;color:var(--text-secondary)">
          🧘 Sambil menunggu bantuan, coba tarik napas perlahan: <strong>4 hitungan masuk, 7 tahan, 8 buang</strong>. Lakukan 3 kali.
        </p>
      </div>

      <div class="flex flex-col gap-3 mt-8 animate-in animate-delay-3">
        <button class="btn btn-secondary btn-block" id="crisis-continue">
          ✍️ Aku ingin terus menulis dulu
        </button>
        <button class="btn btn-ghost btn-block text-muted" id="crisis-home">
          Kembali ke beranda
        </button>
      </div>
    </div>
  `;

  setTimeout(() => {
    el.querySelector('#crisis-continue')?.addEventListener('click', () => navigate('home'));
    el.querySelector('#crisis-home')?.addEventListener('click', () => navigate('home'));
  }, 60);

  return el;
}
