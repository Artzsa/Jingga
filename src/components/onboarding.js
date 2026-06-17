// === JINGGA ONBOARDING ===
import { navigate } from './app.js';
import { setPIN, setOnboarded } from '../data/storage.js';

export function renderOnboarding() {
  const el = document.createElement('div');
  el.className = 'screen';
  el.id = 'onboarding-screen';

  let step = 0;
  const steps = [renderWelcome, renderPrivacy, renderPinSetup, renderReady];

  function render() {
    el.innerHTML = '';
    const content = steps[step](nextStep, prevStep);
    el.appendChild(content);
  }

  function nextStep() { if (step < steps.length - 1) { step++; render(); } }
  function prevStep() { if (step > 0) { step--; render(); } }

  render();
  return el;
}

function renderWelcome(next) {
  const div = document.createElement('div');
  div.className = 'onboarding-step';
  div.innerHTML = `
    <div class="onboarding-hero animate-in">
      <div class="onboarding-icon">🔥</div>
      <h1>Selamat datang di <span class="text-accent">Jingga</span></h1>
      <p class="mt-4">Jurnal emosi cerdas yang membantumu memahami apa yang kamu rasakan — tanpa menghakimi.</p>
    </div>
    <div class="onboarding-features animate-in animate-delay-2">
      <div class="onboarding-feature">
        <span>✍️</span>
        <div>
          <strong>Tulis</strong>
          <p class="text-muted">Ceritakan harimu dengan kata-katamu sendiri</p>
        </div>
      </div>
      <div class="onboarding-feature">
        <span>🧠</span>
        <div>
          <strong>Pahami</strong>
          <p class="text-muted">AI menganalisis 5 dimensi emosi dari tulisanmu</p>
        </div>
      </div>
      <div class="onboarding-feature">
        <span>🌱</span>
        <div>
          <strong>Bertumbuh</strong>
          <p class="text-muted">Dapatkan insight & saran yang personal</p>
        </div>
      </div>
    </div>
    <div class="onboarding-dots animate-in animate-delay-3">
      <div class="progress-dots">
        <div class="progress-dot active"></div>
        <div class="progress-dot"></div>
        <div class="progress-dot"></div>
        <div class="progress-dot"></div>
      </div>
    </div>
  `;
  const btn = document.createElement('button');
  btn.className = 'btn btn-primary btn-lg btn-block mt-8 animate-in animate-delay-4';
  btn.textContent = 'Mulai →';
  btn.addEventListener('click', next);
  div.appendChild(btn);
  return div;
}

function renderPrivacy(next, prev) {
  const div = document.createElement('div');
  div.className = 'onboarding-step';
  div.innerHTML = `
    <div class="animate-in">
      <div class="onboarding-icon">🔒</div>
      <h2>Privasimu Prioritas Kami</h2>
      <div class="card mt-6">
        <div class="privacy-item"><span>✅</span><p>Semua data tersimpan <strong>di perangkatmu saja</strong></p></div>
        <div class="privacy-item"><span>✅</span><p>Dienkripsi dengan <strong>AES-256</strong></p></div>
        <div class="privacy-item"><span>✅</span><p>Tidak ada server, tidak ada tracking</p></div>
        <div class="privacy-item"><span>✅</span><p>Kamu punya <strong>kontrol penuh</strong> atas datamu</p></div>
      </div>
      <p class="text-muted text-center mt-4" style="font-size:var(--fs-sm)">
        Jingga bukan pengganti terapi profesional. Jika kamu membutuhkan bantuan, silakan hubungi profesional kesehatan mental.
      </p>
    </div>
    <div class="progress-dots mt-6">
      <div class="progress-dot"></div>
      <div class="progress-dot active"></div>
      <div class="progress-dot"></div>
      <div class="progress-dot"></div>
    </div>
  `;
  const btns = document.createElement('div');
  btns.className = 'flex gap-3 mt-8';
  btns.innerHTML = `<button class="btn btn-ghost" id="ob-back">← Kembali</button>`;
  const nextBtn = document.createElement('button');
  nextBtn.className = 'btn btn-primary btn-block';
  nextBtn.textContent = 'Aku mengerti →';
  nextBtn.addEventListener('click', next);
  btns.querySelector('#ob-back').addEventListener('click', prev);
  btns.appendChild(nextBtn);
  div.appendChild(btns);
  return div;
}

function renderPinSetup(next, prev) {
  const div = document.createElement('div');
  div.className = 'onboarding-step';
  div.innerHTML = `
    <div class="animate-in">
      <div class="onboarding-icon">🔐</div>
      <h2>Buat PIN</h2>
      <p class="text-muted mt-2">4 digit untuk mengunci jurnalmu</p>
      <div class="pin-input-container mt-8" id="pin-container">
        <div class="pin-dots">
          <div class="pin-dot" id="pd-0"></div>
          <div class="pin-dot" id="pd-1"></div>
          <div class="pin-dot" id="pd-2"></div>
          <div class="pin-dot" id="pd-3"></div>
        </div>
        <p class="text-muted text-center mt-4" id="pin-label">Masukkan PIN baru</p>
      </div>
      <div class="pin-keypad mt-6" id="pin-keypad"></div>
    </div>
    <div class="progress-dots mt-6">
      <div class="progress-dot"></div>
      <div class="progress-dot"></div>
      <div class="progress-dot active"></div>
      <div class="progress-dot"></div>
    </div>
  `;

  let pin = '';
  let confirmMode = false;
  let firstPin = '';

  const updateDots = () => {
    for (let i = 0; i < 4; i++) {
      const dot = div.querySelector(`#pd-${i}`);
      if (dot) dot.classList.toggle('filled', i < pin.length);
    }
  };

  const handleKey = (num) => {
    if (pin.length >= 4) return;
    pin += num;
    updateDots();

    if (pin.length === 4) {
      setTimeout(() => {
        if (!confirmMode) {
          firstPin = pin;
          pin = '';
          confirmMode = true;
          updateDots();
          div.querySelector('#pin-label').textContent = 'Konfirmasi PIN';
        } else {
          if (pin === firstPin) {
            setPIN(pin);
            next();
          } else {
            pin = '';
            confirmMode = false;
            firstPin = '';
            updateDots();
            const label = div.querySelector('#pin-label');
            label.textContent = 'PIN tidak cocok, coba lagi';
            label.style.color = 'var(--zona-merah)';
            setTimeout(() => {
              label.textContent = 'Masukkan PIN baru';
              label.style.color = '';
            }, 2000);
          }
        }
      }, 200);
    }
  };

  setTimeout(() => {
    const keypad = div.querySelector('#pin-keypad');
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
  }, 0);

  return div;
}

function renderReady(next) {
  const div = document.createElement('div');
  div.className = 'onboarding-step';
  div.innerHTML = `
    <div class="animate-in" style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">
      <div class="onboarding-icon" style="font-size:4rem;animation:breathe 3s ease-in-out infinite">🔥</div>
      <h2 class="mt-6">Kamu siap!</h2>
      <p class="text-muted mt-4">Jingga siap menemanimu. Ingat, tidak ada tulisan yang salah — setiap kata adalah langkah untuk lebih mengenal dirimu.</p>
      <div class="card mt-8" style="text-align:left">
        <p style="color:var(--jingga-400);font-weight:600;margin-bottom:var(--sp-2)">💡 Tips pertama:</p>
        <p class="text-muted">Mulai dengan menulis apapun yang ada di pikiranmu. Tidak perlu rapi, tidak perlu panjang. Cukup jujur.</p>
      </div>
    </div>
    <div class="progress-dots mt-6">
      <div class="progress-dot"></div>
      <div class="progress-dot"></div>
      <div class="progress-dot"></div>
      <div class="progress-dot active"></div>
    </div>
  `;
  const btn = document.createElement('button');
  btn.className = 'btn btn-primary btn-lg btn-block mt-8 animate-in animate-delay-2';
  btn.textContent = '🔥 Mulai Menulis';
  btn.addEventListener('click', () => {
    setOnboarded();
    navigate('home');
  });
  div.appendChild(btn);
  return div;
}
