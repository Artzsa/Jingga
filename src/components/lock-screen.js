// === JINGGA LOCK SCREEN ===
import { navigate } from './app.js';
import { verifyPIN, clearAllData, hasPIN, hasSecurityQuestion, getSecurityQuestion, verifySecurityAnswer, recoverWithAnswer, autoDeleteExpired } from '../data/storage.js';

export function renderLockScreen() {
  const el = document.createElement('div');
  el.className = 'screen';
  el.id = 'lock-screen';

  el.innerHTML = `
    <div class="lock-container">
      <div class="lock-logo animate-in">
        <div class="lock-icon">🔥</div>
        <h2>Jingga</h2>
        <p class="text-muted mt-2">Masukkan PIN untuk membuka</p>
      </div>
      <div class="pin-input-container mt-8 animate-in animate-delay-1">
        <div class="pin-dots">
          <div class="pin-dot" id="lp-0"></div>
          <div class="pin-dot" id="lp-1"></div>
          <div class="pin-dot" id="lp-2"></div>
          <div class="pin-dot" id="lp-3"></div>
        </div>
        <p class="text-muted text-center mt-4" id="lock-msg">&nbsp;</p>
      </div>
      <div class="pin-keypad mt-6 animate-in animate-delay-2" id="lock-keypad"></div>
      <button class="btn btn-ghost mt-6 text-muted" id="forgot-pin" style="font-size:var(--fs-sm)">Lupa PIN?</button>
    </div>

    <!-- Recovery overlay -->
    <div class="modal-overlay" id="recovery-modal" style="display:none">
      <div class="modal-content">
        <div id="recovery-content"></div>
      </div>
    </div>
  `;

  let pin = '';
  let attempts = 0;
  let recoveryAttempts = 0;
  let lockedUntil = 0;

  const isLocked = () => Date.now() < lockedUntil;

  const updateLockMsg = () => {
    const msg = el.querySelector('#lock-msg');
    if (isLocked()) {
      const secs = Math.ceil((lockedUntil - Date.now()) / 1000);
      msg.textContent = `Tunggu ${secs} detik`;
      msg.style.color = 'var(--zona-merah)';
    } else {
      msg.innerHTML = '&nbsp;';
      msg.style.color = '';
    }
  };

  const lockLoop = setInterval(() => {
    if (isLocked()) updateLockMsg();
    else clearInterval(lockLoop);
  }, 1000);

  const updateDots = () => {
    for (let i = 0; i < 4; i++) {
      const dot = el.querySelector(`#lp-${i}`);
      if (dot) dot.classList.toggle('filled', i < pin.length);
    }
  };

  const shakeAnimation = () => {
    const dots = el.querySelector('.pin-dots');
    if (dots) {
      dots.style.animation = 'shake 0.5s ease';
      setTimeout(() => dots.style.animation = '', 500);
    }
  };

  const handleKey = (num) => {
    if (pin.length >= 4) return;
    if (isLocked()) return;
    pin += num;
    updateDots();

    if (pin.length === 4) {
      setTimeout(() => {
        if (verifyPIN(pin)) {
          autoDeleteExpired();
          navigate('home');
        } else {
          attempts++;
          pin = '';
          updateDots();
          shakeAnimation();
          const msg = el.querySelector('#lock-msg');
          if (attempts >= 5) {
            lockedUntil = Date.now() + 30000;
            msg.textContent = 'Terlalu banyak percobaan. Tunggu 30 detik.';
            msg.style.color = 'var(--zona-merah)';
          } else if (attempts >= 3) {
            msg.textContent = 'PIN salah. Gunakan opsi Lupa PIN.';
            msg.style.color = 'var(--zona-merah)';
          } else {
            msg.textContent = 'PIN salah, coba lagi';
            msg.style.color = 'var(--zona-merah)';
          }
          setTimeout(() => { if (!isLocked()) { msg.innerHTML = '&nbsp;'; msg.style.color = ''; } }, 2500);
        }
      }, 200);
    }
  };

  function showRecovery() {
    const overlay = el.querySelector('#recovery-modal');
    const content = el.querySelector('#recovery-content');
    if (!overlay || !content) return;

    const hasSQ = hasSecurityQuestion();

    if (!hasSQ) {
      content.innerHTML = `
        <h3 class="mb-4">🔐 Lupa PIN</h3>
        <p class="text-muted" style="line-height:1.7">Kamu belum mengatur pertanyaan keamanan. Satu-satunya cara adalah menghapus semua data dan memulai dari awal.</p>
        <div class="flex flex-col gap-3 mt-8">
          <button class="btn btn-danger btn-block" id="recovery-nuke">🗑️ Hapus Semua Data</button>
          <button class="btn btn-ghost btn-block text-muted" id="recovery-cancel">Batal</button>
        </div>
      `;
      overlay.style.display = 'flex';
      setTimeout(() => {
        content.querySelector('#recovery-nuke')?.addEventListener('click', () => {
          clearAllData();
          navigate('onboarding');
        });
        content.querySelector('#recovery-cancel')?.addEventListener('click', () => {
          overlay.style.display = 'none';
        });
      }, 0);
      return;
    }

    content.innerHTML = `
      <h3 class="mb-2">🔐 Lupa PIN</h3>
      <p class="text-muted mb-4" style="font-size:var(--fs-sm)">Jawab pertanyaan keamanan untuk mereset PIN.</p>
      <div class="card">
        <p style="font-size:var(--fs-sm);font-weight:600;margin-bottom:var(--sp-3)">${getSecurityQuestion()}</p>
        <input type="text" id="recovery-answer" placeholder="Ketik jawabanmu..." autocomplete="off" style="background:var(--bg-elevated)">
      </div>
      <p class="text-muted mt-3" id="recovery-error" style="font-size:var(--fs-sm);color:var(--zona-merah);display:none">Jawaban salah. Sisa percobaan: 3</p>
      <div class="flex flex-col gap-3 mt-8">
        <button class="btn btn-primary btn-block" id="recovery-submit">🔓 Reset PIN</button>
        <button class="btn btn-ghost btn-block text-muted" id="recovery-nuke-alt" style="font-size:var(--fs-sm)">Saya lupa jawabannya — hapus semua data</button>
        <button class="btn btn-ghost btn-block text-muted" id="recovery-cancel">Batal</button>
      </div>
    `;
    overlay.style.display = 'flex';

    setTimeout(() => {
      const answerInput = content.querySelector('#recovery-answer');
      answerInput?.focus();

      content.querySelector('#recovery-submit')?.addEventListener('click', () => {
        const answer = answerInput?.value.trim();
        if (!answer) return;

        if (recoverWithAnswer(answer)) {
          overlay.style.display = 'none';
          navigate('onboarding', { startStep: 2, returnTo: 'home' });
        } else {
          recoveryAttempts++;
          const remaining = 3 - recoveryAttempts;
          const errEl = content.querySelector('#recovery-error');
          if (remaining <= 0) {
            errEl.textContent = 'Percobaan habis. Data akan dihapus.';
            errEl.style.display = '';
            clearAllData();
            setTimeout(() => navigate('onboarding'), 1500);
          } else {
            errEl.textContent = `Jawaban salah. Sisa percobaan: ${remaining}`;
            errEl.style.display = '';
            answerInput.value = '';
            answerInput.focus();
          }
        }
      });

      content.querySelector('#recovery-nuke-alt')?.addEventListener('click', () => {
        if (confirm('Semua data akan dihapus permanen. Lanjutkan?')) {
          clearAllData();
          navigate('onboarding');
        }
      });

      content.querySelector('#recovery-cancel')?.addEventListener('click', () => {
        overlay.style.display = 'none';
      });

      answerInput?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') content.querySelector('#recovery-submit')?.click();
      });
    }, 0);
  }

  setTimeout(() => {
    const keypad = el.querySelector('#lock-keypad');
    if (!keypad) return;
    for (let i = 1; i <= 9; i++) {
      const btn = document.createElement('button');
      btn.className = 'pin-key';
      btn.textContent = i;
      btn.addEventListener('click', () => handleKey(String(i)));
      keypad.appendChild(btn);
    }
    const empty = document.createElement('div');
    keypad.appendChild(empty);
    const zero = document.createElement('button');
    zero.className = 'pin-key';
    zero.textContent = '0';
    zero.addEventListener('click', () => handleKey('0'));
    keypad.appendChild(zero);
    const del = document.createElement('button');
    del.className = 'pin-key pin-key-del';
    del.textContent = '⌫';
    del.addEventListener('click', () => { pin = pin.slice(0,-1); updateDots(); });
    keypad.appendChild(del);

    el.querySelector('#forgot-pin').addEventListener('click', showRecovery);
  }, 0);

  return el;
}
