// === JINGGA LOCK SCREEN ===
import { navigate } from './app.js';
import { verifyPIN, clearAllData, hasPIN } from '../data/storage.js';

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
  `;

  let pin = '';
  let attempts = 0;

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
    pin += num;
    updateDots();

    if (pin.length === 4) {
      setTimeout(() => {
        if (verifyPIN(pin)) {
          navigate('home');
        } else {
          attempts++;
          pin = '';
          updateDots();
          shakeAnimation();
          const msg = el.querySelector('#lock-msg');
          msg.textContent = attempts >= 3 ? 'PIN salah. Lupa PIN untuk reset.' : 'PIN salah, coba lagi';
          msg.style.color = 'var(--zona-merah)';
          setTimeout(() => { msg.innerHTML = '&nbsp;'; msg.style.color = ''; }, 2500);
        }
      }, 200);
    }
  };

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

    el.querySelector('#forgot-pin').addEventListener('click', () => {
      if (confirm('Lupa PIN? Semua data akan dihapus untuk melindungi privasimu. Lanjutkan?')) {
        clearAllData();
        navigate('onboarding');
      }
    });
  }, 0);

  return el;
}
