// === JINGGA SETTINGS ===
import { navigate, renderNav } from './app.js';
import { getSettings, saveSettings, clearAllData, getAllEntries, getSecurityQuestion, hasSecurityQuestion, removeSecurityQuestion } from '../data/storage.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderSettings() {
  const el = document.createElement('div');
  el.className = 'screen-scroll';
  el.id = 'settings-screen';
  const settings = getSettings();
  const entryCount = getAllEntries().length;

  el.innerHTML = `
    <div class="animate-in">
      <h1>⚙️ Pengaturan</h1>
      <p class="text-muted mt-1">Kontrol penuh ada di tanganmu</p>
    </div>

    <!-- Display Name -->
    <div class="card mt-6 animate-in animate-delay-1">
      <h3 class="mb-4">✏️ Nama Tampilan</h3>
      <div>
        <input type="text" id="display-name-input" value="${escapeHtml(settings.displayName || 'Jingga User')}" placeholder="Nama kamu..." maxlength="30" autocomplete="off">
        <p class="text-muted mt-2" style="font-size:var(--fs-xs)">Akan tampil di sidebar</p>
      </div>
    </div>

    <!-- Privacy Mode -->
    <div class="card mt-4 animate-in animate-delay-1">
      <h3 class="mb-4">🔒 Mode Privasi</h3>
      <div class="privacy-options">
        <label class="privacy-option ${settings.privacyMode === 'full' ? 'active' : ''}">
          <input type="radio" name="privacy" value="full" ${settings.privacyMode === 'full' ? 'checked' : ''}>
          <div>
            <strong>Simpan Semua</strong>
            <p class="text-muted" style="font-size:var(--fs-sm)">Teks & semua analisis disimpan terenkripsi</p>
          </div>
        </label>
        <label class="privacy-option ${settings.privacyMode === 'insight' ? 'active' : ''}">
          <input type="radio" name="privacy" value="insight" ${settings.privacyMode === 'insight' ? 'checked' : ''}>
          <div>
            <strong>Insight Saja</strong>
            <p class="text-muted" style="font-size:var(--fs-sm)">Hanya skor & insight, teks tidak disimpan</p>
          </div>
        </label>
        <label class="privacy-option ${settings.privacyMode === 'ghost' ? 'active' : ''}">
          <input type="radio" name="privacy" value="ghost" ${settings.privacyMode === 'ghost' ? 'checked' : ''}>
          <div>
            <strong>Ghost Mode</strong>
            <p class="text-muted" style="font-size:var(--fs-sm)">Tidak ada yang disimpan — sesi langsung</p>
          </div>
        </label>
      </div>
    </div>

    <!-- PIN Management -->
    <div class="card mt-4 animate-in animate-delay-2">
      <h3 class="mb-4">🔐 PIN</h3>
      <div class="flex items-center justify-between">
        <div>
          <p>PIN aktif</p>
          <p class="text-muted" style="font-size:var(--fs-sm)">Ubah PIN untuk mengamankan jurnalmu</p>
        </div>
        <button class="btn btn-secondary btn-sm" id="btn-change-pin">Ubah PIN</button>
      </div>
    </div>

    <!-- Security Question -->
    <div class="card mt-4 animate-in animate-delay-2">
      <h3 class="mb-4">🔒 Pertanyaan Keamanan</h3>
      <div class="flex items-center justify-between">
        <div>
          <p>${hasSecurityQuestion() ? '✅ Sudah diatur' : '❌ Belum diatur'}</p>
          <p class="text-muted" style="font-size:var(--fs-sm)">${hasSecurityQuestion() ? getSecurityQuestion() : 'Gunakan untuk memulihkan akses jika lupa PIN'}</p>
        </div>
        <button class="btn btn-secondary btn-sm" id="btn-security-q">
          ${hasSecurityQuestion() ? 'Ganti' : 'Atur'}
        </button>
      </div>
      ${hasSecurityQuestion() ? `
      <button class="btn btn-ghost btn-sm mt-3 text-muted" id="btn-remove-security-q" style="font-size:var(--fs-xs);color:var(--zona-merah)">Hapus pertanyaan keamanan</button>
      ` : ''}
    </div>

    <!-- Auto Delete -->
    <div class="card mt-4 animate-in animate-delay-2">
      <h3 class="mb-4">🗑️ Hapus Otomatis</h3>
      <select id="auto-delete-select" style="background:var(--bg-elevated);border:1px solid var(--glass-border);color:var(--text-primary);padding:var(--sp-3);border-radius:var(--radius-md);width:100%">
        <option value="0" ${settings.autoDeleteDays===0?'selected':''}>Tidak pernah</option>
        <option value="30" ${settings.autoDeleteDays===30?'selected':''}>Setelah 30 hari</option>
        <option value="60" ${settings.autoDeleteDays===60?'selected':''}>Setelah 60 hari</option>
        <option value="90" ${settings.autoDeleteDays===90?'selected':''}>Setelah 90 hari</option>
      </select>
    </div>

    <!-- Data Stats -->
    <div class="card mt-4 animate-in animate-delay-3">
      <h3 class="mb-4">📊 Data Tersimpan</h3>
      <div class="flex items-center justify-between">
        <p class="text-muted">${entryCount} entri jurnal</p>
        <button class="btn btn-secondary btn-sm" id="btn-export">Export JSON</button>
      </div>
    </div>

    <!-- About -->
    <div class="card mt-4 animate-in animate-delay-3">
      <h3 class="mb-3">ℹ️ Tentang Jingga</h3>
      <p class="text-muted" style="font-size:var(--fs-sm);line-height:1.7">
        Jingga v1.0.0 — Jurnal emosi cerdas berbasis NLP Bahasa Indonesia.<br><br>
        ⚠️ <em>Jingga bukan pengganti terapi atau konseling profesional. Jika kamu membutuhkan bantuan, silakan hubungi profesional kesehatan mental.</em>
      </p>
    </div>

    <!-- Danger Zone -->
    <div class="card mt-6 animate-in animate-delay-4" style="border-color:rgba(239,68,68,0.3)">
      <h3 class="mb-2" style="color:var(--zona-merah)">⚠️ Zona Bahaya</h3>
      <p class="text-muted" style="font-size:var(--fs-sm);margin-bottom:var(--sp-4)">Hapus semua data secara permanen. Tidak bisa dibatalkan.</p>
      <button class="btn btn-danger btn-block" id="btn-nuke">🗑️ Hapus Semua Data</button>
    </div>
  `;

  setTimeout(() => {
    // Privacy mode
    el.querySelectorAll('input[name="privacy"]').forEach(radio => {
      radio.addEventListener('change', () => {
        el.querySelectorAll('.privacy-option').forEach(o => o.classList.remove('active'));
        radio.closest('.privacy-option').classList.add('active');
        settings.privacyMode = radio.value;
        saveSettings(settings);
      });
    });

    // Display Name
    el.querySelector('#display-name-input')?.addEventListener('input', (e) => {
      settings.displayName = e.target.value.trim() || 'Jingga User';
      saveSettings(settings);
    });

    // Auto delete
    el.querySelector('#auto-delete-select')?.addEventListener('change', (e) => {
      settings.autoDeleteDays = parseInt(e.target.value);
      saveSettings(settings);
    });

    // Security Question
    el.querySelector('#btn-security-q')?.addEventListener('click', () => {
      navigate('onboarding', { startStep: 2, returnTo: 'settings' }); // Ubah PIN dulu baru security question
    });
    el.querySelector('#btn-remove-security-q')?.addEventListener('click', () => {
      if (confirm('Hapus pertanyaan keamanan? Kamu tidak bisa reset PIN tanpa jawaban.')) {
        if (confirm('Yakin? Jika lupa PIN nanti, data akan terhapus.')) {
          removeSecurityQuestion();
          navigate('settings');
        }
      }
    });

    // Change PIN
    el.querySelector('#btn-change-pin')?.addEventListener('click', () => {
      navigate('onboarding', { startStep: 2, returnTo: 'settings' }); // Langsung ke step PIN
    });

    // Export
    el.querySelector('#btn-export')?.addEventListener('click', () => {
      const data = JSON.stringify(getAllEntries(), null, 2);
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `jingga-export-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });

    // Nuke
    el.querySelector('#btn-nuke')?.addEventListener('click', () => {
      if (confirm('Yakin? Semua data akan dihapus permanen.') &&
          confirm('Ini benar-benar tidak bisa dibatalkan. Lanjutkan?')) {
        clearAllData();
        navigate('onboarding');
      }
    });

    renderNav();
  }, 60);

  return el;
}
