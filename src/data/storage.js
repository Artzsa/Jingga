// === JINGGA DATA STORAGE — Encrypted localStorage ===
import CryptoJS from 'crypto-js';
import { analyzeEntry } from '../engine/analyzer.js';

const KEYS = {
  entries: 'jingga_entries',
  settings: 'jingga_settings',
  pin: 'jingga_pin',
  onboarded: 'jingga_onboarded',
  recovery: 'jingga_recovery',
  master: 'jingga_master',
  backup: 'jingga_backup',
  salt: 'jingga_salt',
};

const DEFAULT_SALT = 'jingga-salt-2024';
let _masterKey = null;

function getSalt() {
  return localStorage.getItem(KEYS.salt) || DEFAULT_SALT;
}

function deriveKey(input) {
  return CryptoJS.PBKDF2(input, getSalt(), { keySize: 256/32, iterations: 1000 }).toString();
}

function encrypt(data) {
  if (!_masterKey) return JSON.stringify(data);
  return CryptoJS.AES.encrypt(JSON.stringify(data), _masterKey).toString();
}

function decrypt(ciphertext) {
  if (!_masterKey) {
    try { return JSON.parse(ciphertext); } catch { return null; }
  }
  try {
    const bytes = CryptoJS.AES.decrypt(ciphertext, _masterKey);
    return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
  } catch { return null; }
}

// === PIN & MASTER KEY ===
export function setPIN(pin) {
  const hash = CryptoJS.SHA256(pin).toString();
  localStorage.setItem(KEYS.pin, hash);

  if (!_masterKey) {
    _masterKey = CryptoJS.lib.WordArray.random(256/32).toString();
    if (!localStorage.getItem(KEYS.salt)) {
      localStorage.setItem(KEYS.salt, CryptoJS.lib.WordArray.random(128/32).toString());
    }
  }

  const pinKey = deriveKey(pin);
  localStorage.setItem(KEYS.master, CryptoJS.AES.encrypt(_masterKey, pinKey).toString());
}

export function verifyPIN(pin) {
  const stored = localStorage.getItem(KEYS.pin);
  if (!stored) return false;
  const ok = CryptoJS.SHA256(pin).toString() === stored;
  if (ok) {
    const pinKey = deriveKey(pin);
    const encryptedMaster = localStorage.getItem(KEYS.master);
    if (encryptedMaster) {
      try {
        _masterKey = CryptoJS.AES.decrypt(encryptedMaster, pinKey).toString(CryptoJS.enc.Utf8);
      } catch { return false; }
    } else {
      _masterKey = pinKey;
    }
  }
  return ok;
}

export function hasPIN() {
  return !!localStorage.getItem(KEYS.pin);
}

// === ONBOARDING ===
export function isOnboarded() {
  return localStorage.getItem(KEYS.onboarded) === 'true';
}

export function setOnboarded() {
  localStorage.setItem(KEYS.onboarded, 'true');
}

// === ENTRIES CRUD ===
export function getAllEntries() {
  const raw = localStorage.getItem(KEYS.entries);
  if (!raw) return [];
  const data = decrypt(raw);
  return Array.isArray(data) ? data.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)) : [];
}

export function saveEntry(entry) {
  const entries = getAllEntries();
  const idx = entries.findIndex(e => e.id === entry.id);
  if (idx >= 0) entries[idx] = entry;
  else entries.unshift(entry);
  localStorage.setItem(KEYS.entries, encrypt(entries));
}

export function deleteEntry(id) {
  const entries = getAllEntries().filter(e => e.id !== id);
  localStorage.setItem(KEYS.entries, encrypt(entries));
}

export function getEntryById(id) {
  return getAllEntries().find(e => e.id === id) || null;
}

export function getEntriesRange(daysBack) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - daysBack);
  return getAllEntries().filter(e => new Date(e.createdAt) >= cutoff);
}

// === SETTINGS (encrypted) ===
export function getSettings() {
  const raw = localStorage.getItem(KEYS.settings);
  if (!raw) return { privacyMode: 'full', autoDeleteDays: 0, theme: 'dark', displayName: 'Jingga User' };
  if (!_masterKey) {
    try { return JSON.parse(raw); } catch { return { privacyMode: 'full', autoDeleteDays: 0, theme: 'dark', displayName: 'Jingga User' }; }
  }
  try {
    const bytes = CryptoJS.AES.decrypt(raw, _masterKey);
    return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
  } catch {
    try { return JSON.parse(raw); } catch { return { privacyMode: 'full', autoDeleteDays: 0, theme: 'dark', displayName: 'Jingga User' }; }
  }
}

export function saveSettings(settings) {
  if (_masterKey) {
    localStorage.setItem(KEYS.settings, CryptoJS.AES.encrypt(JSON.stringify(settings), _masterKey).toString());
  } else {
    localStorage.setItem(KEYS.settings, JSON.stringify(settings));
  }
}

export function autoDeleteExpired() {
  const settings = getSettings();
  if (!settings.autoDeleteDays || settings.autoDeleteDays <= 0) return;
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - settings.autoDeleteDays);
  const entries = getAllEntries().filter(e => new Date(e.createdAt) > cutoff);
  localStorage.setItem(KEYS.entries, encrypt(entries));
}

// === RECOVERY (SECURITY QUESTION) ===
function deriveBackupKey(answer) {
  return CryptoJS.PBKDF2(answer.toLowerCase().trim(), getSalt(), { keySize: 256/32, iterations: 100 }).toString();
}

export function setSecurityQuestion(question, answer) {
  const normalized = answer.toLowerCase().trim();
  const data = { question, answerHash: CryptoJS.SHA256(normalized).toString() };
  localStorage.setItem(KEYS.recovery, JSON.stringify(data));

  if (_masterKey) {
    const backupKey = deriveBackupKey(normalized);
    localStorage.setItem(KEYS.backup, CryptoJS.AES.encrypt(_masterKey, backupKey).toString());
  }
}

export function getSecurityQuestion() {
  const raw = localStorage.getItem(KEYS.recovery);
  if (!raw) return null;
  try { return JSON.parse(raw).question; } catch { return null; }
}

export function hasSecurityQuestion() {
  return !!localStorage.getItem(KEYS.recovery);
}

export function verifySecurityAnswer(answer) {
  const raw = localStorage.getItem(KEYS.recovery);
  if (!raw) return false;
  try {
    const data = JSON.parse(raw);
    return CryptoJS.SHA256(answer.toLowerCase().trim()).toString() === data.answerHash;
  } catch { return false; }
}

export function recoverWithAnswer(answer) {
  const raw = localStorage.getItem(KEYS.recovery);
  if (!raw) return false;
  try {
    const data = JSON.parse(raw);
    const normalized = answer.toLowerCase().trim();
    const hash = CryptoJS.SHA256(normalized).toString();
    if (hash !== data.answerHash) return false;
    const backupKey = deriveBackupKey(normalized);
    const encryptedMaster = localStorage.getItem(KEYS.backup);
    if (!encryptedMaster) return false;
    _masterKey = CryptoJS.AES.decrypt(encryptedMaster, backupKey).toString(CryptoJS.enc.Utf8);
    return true;
  } catch { return false; }
}

export function removeSecurityQuestion() {
  localStorage.removeItem(KEYS.recovery);
  localStorage.removeItem(KEYS.backup);
}

// === DANGER ===
export function clearAllData() {
  Object.values(KEYS).forEach(k => localStorage.removeItem(k));
  _masterKey = null;
}

// === DEMO DATA ===
export function loadDemoData() {
  const samples = [
    { text: "Hari ini cukup menyenangkan. Ketemu teman lama, ngobrol banyak hal. Rasanya hangat banget bisa reconnect. Tapi pulangnya agak capek.", mood: 4, energy: 3, tags: ['pertemanan'], body: ['dada'] },
    { text: "Capek banget kerja hari ini. Deadline numpuk, bos marah-marah, dan aku ngerasa gak pernah cukup. Kayaknya aku selalu gagal melakukan sesuatu dengan benar.", mood: 2, energy: 2, tags: ['kerja'], body: ['kepala','punggung'] },
    { text: "Aku bersyukur hari ini bisa istirahat. Tidur siang, masak makanan favorit. Rasanya tenang dan damai. Setidaknya hari ini aku bisa memberikan waktu untuk diriku sendiri.", mood: 5, energy: 3, tags: ['diri_sendiri'], body: ['tidak_terasa'] },
    { text: "Galau banget soal hubungan. Dia kayaknya udah gak peduli lagi. Aku ngerasa sendirian padahal kita masih bersama. Mau ngomong tapi takut jadi masalah.", mood: 2, energy: 2, tags: ['hubungan'], body: ['dada','perut'] },
    { text: "Meeting tadi berjalan lancar! Presentasiku diterima dengan baik, dapat pujian dari direktur. Aku bangga sama diriku hari ini.", mood: 5, energy: 4, tags: ['kerja'], body: ['tidak_terasa'] },
    { text: "Gak bisa tidur semalam. Pikiran isinya cemas terus soal masa depan. Bagaimana kalau aku gak bisa bayar cicilan? Semuanya terasa overwhelm.", mood: 1, energy: 1, tags: ['keuangan','kesehatan'], body: ['kepala','dada'] },
    { text: "Hari biasa aja. Gak ada yang spesial. Kerja, makan, pulang. Monoton. Tapi ya sudahlah, setidaknya gak ada masalah besar.", mood: 3, energy: 3, tags: ['kerja'], body: ['tidak_terasa'] },
    { text: "Teleponan sama mama tadi. Kangen banget. Dia cerita soal kebun, soal kucing baru. Hal-hal sederhana tapi bikin aku tersenyum.", mood: 4, energy: 3, tags: ['keluarga'], body: ['dada'] },
    { text: "Frustrasi sama diri sendiri. Bilang mau olahraga tapi gak pernah jalan. Harusnya aku lebih baik dari ini. Kok bisa sih aku segini malasnya.", mood: 2, energy: 2, tags: ['diri_sendiri'], body: ['kepala'] },
    { text: "Aku putuskan untuk mulai terapi minggu depan. Rasanya takut tapi juga lega karena akhirnya berani mengambil langkah. Aku tahu ini yang aku butuhkan.", mood: 3, energy: 3, tags: ['kesehatan','diri_sendiri'], body: ['dada'] },
    { text: "Hari ini produktif banget! Selesaiin 3 task besar, gym sore, dan masak makan malam sehat. Rasanya energik dan berdaya.", mood: 5, energy: 5, tags: ['kerja','kesehatan'], body: ['tidak_terasa'] },
    { text: "Bertengkar sama pacar lagi soal hal yang sama. Capek. Rasanya aku bicara tapi gak didengar. Mungkin kita memang gak cocok.", mood: 1, energy: 2, tags: ['hubungan'], body: ['dada','kepala'] },
    { text: "Jalan pagi tadi terasa menyegarkan. Udara masih dingin, matahari baru naik. Aku bersyukur bisa menikmati hal sederhana seperti ini.", mood: 4, energy: 4, tags: ['diri_sendiri','kesehatan'], body: ['tidak_terasa'] },
    { text: "Ada masalah di kantor yang bikin stress tapi aku coba hadapi satu per satu. Aku tahu gak bisa selesai semua hari ini, tapi aku sudah mulai.", mood: 3, energy: 3, tags: ['kerja'], body: ['kepala'] },
  ];

  const entries = [];
  for (let i = 0; i < 30; i++) {
    const s = samples[i % samples.length];
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    d.setHours(8 + Math.floor(Math.random() * 14), Math.floor(Math.random() * 60));

    const analysis = analyzeEntry(s.text);
    entries.push({
      id: `demo_${i}`,
      text: s.text,
      moodPre: s.mood,
      moodPost: Math.min(5, Math.max(1, s.mood + (i % 3 === 0 ? 1 : 0))),
      energy: s.energy,
      tags: s.tags,
      bodyCheck: s.body,
      analysis,
      createdAt: d.toISOString(),
      updatedAt: d.toISOString(),
    });
  }

  const sorted = entries.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  localStorage.setItem(KEYS.entries, encrypt(sorted));
}
