// === JINGGA SENTIMENT ENGINE — Complete 5-Dimension Analysis ===
import { LEXICON_POSITIF, LEXICON_NEGATIF, INTENSIFIER, NEGATION, FRASA_KHUSUS,
  KATA_HIGH_AROUSAL, KATA_LOW_AROUSAL, HIGH_DOMINANCE, LOW_DOMINANCE,
  CONNECTED_WORDS, ISOLATED_WORDS, COGNITIVE_DISTORTIONS } from './lexicon.js';
import { preprocess } from './preprocessing.js';

// ===== DIMENSION 1: VALENCE =====
export function hitungValensi(preprocessed) {
  const { tokens, cleaned } = preprocessed;
  if (!tokens || tokens.length === 0) return { score: 0, emotions: [] };
  const emotions = [];
  const skorList = [];

  // Check special phrases first (highest priority)
  for (const [frasa, [skor, kategori, flag]] of Object.entries(FRASA_KHUSUS)) {
    if (cleaned.includes(frasa)) {
      skorList.push(skor);
      emotions.push({ word: frasa, score: skor, category: kategori, flag });
    }
  }

  // Individual token scoring
  for (let i = 0; i < tokens.length; i++) {
    const kata = tokens[i];
    let skor = 0, kategori = '';

    // Skip if already matched in phrase
    if (emotions.some(e => e.word.includes(kata) && e.flag)) continue;

    if (LEXICON_POSITIF[kata]) {
      [skor, kategori] = LEXICON_POSITIF[kata];
    } else if (LEXICON_NEGATIF[kata]) {
      [skor, kategori] = LEXICON_NEGATIF[kata];
    } else continue;

    // Apply intensifier
    if (i > 0 && INTENSIFIER[tokens[i - 1]]) {
      skor *= INTENSIFIER[tokens[i - 1]];
    }
    if (i < tokens.length - 1 && INTENSIFIER[tokens[i + 1]]) {
      skor *= INTENSIFIER[tokens[i + 1]];
    }

    // Apply negation (within distance of 3)
    let negated = false;
    for (let j = Math.max(0, i - 3); j < i; j++) {
      if (NEGATION.includes(tokens[j])) { negated = true; break; }
    }
    if (negated) skor *= -0.7;

    skor = Math.max(-1, Math.min(1, skor));
    skorList.push(skor);
    emotions.push({ word: kata, score: skor, category: kategori });
  }

  if (skorList.length === 0) return { score: 0, emotions };

  // Recency weighting: last 30% gets 1.5x
  const weights = skorList.map((_, i) => {
    return i >= skorList.length * 0.7 ? 1.5 : 1.0;
  });
  const weightedSum = skorList.reduce((s, v, i) => s + v * weights[i], 0);
  const weightTotal = weights.reduce((s, w) => s + w, 0);
  const score = Math.max(-1, Math.min(1, weightedSum / weightTotal));

  return { score: Math.round(score * 100) / 100, emotions };
}

// ===== DIMENSION 2: AROUSAL =====
export function hitungArousal(preprocessed) {
  const { tokens, cleaned, stats } = preprocessed;
  let scores = [];

  // Keyword-based arousal
  for (const [kata, skor] of Object.entries(KATA_HIGH_AROUSAL)) {
    if (cleaned.includes(kata)) scores.push(skor);
  }
  for (const [kata, skor] of Object.entries(KATA_LOW_AROUSAL)) {
    if (cleaned.includes(kata)) scores.push(skor);
  }

  // Structural signals
  let structural = 2.5; // baseline
  structural += Math.min(1, stats.exclamationCount * 0.3);
  structural += Math.min(1, stats.capsRatio * 2.0);
  if (stats.avgWordsPerSentence > 0 && stats.avgWordsPerSentence < 4) structural += 0.5;
  structural += Math.min(0.5, stats.elongations * 0.2);
  structural += Math.min(0.5, stats.emojiCount * 0.1);
  scores.push(Math.min(5, structural));

  if (scores.length === 0) return 2.5;
  const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
  return Math.round(Math.max(0, Math.min(5, avg)) * 10) / 10;
}

// ===== DIMENSION 3: DOMINANCE =====
export function hitungDominance(preprocessed) {
  const { cleaned } = preprocessed;
  let scores = [];

  for (const [frasa, skor] of Object.entries(HIGH_DOMINANCE)) {
    if (cleaned.includes(frasa)) scores.push(skor);
  }
  for (const [frasa, skor] of Object.entries(LOW_DOMINANCE)) {
    if (cleaned.includes(frasa)) scores.push(skor);
  }

  // Pronoun analysis: "aku" + active verb = higher dominance
  const akuActive = (cleaned.match(/\baku\s+(akan|mau|coba|putus|pilih|bisa|harus|perlu)\b/g) || []).length;
  if (akuActive > 0) scores.push(Math.min(5, 3 + akuActive * 0.5));

  // Passive subject: someone else doing to "aku"
  const passive = (cleaned.match(/\b(di\w+|dipaksa|disuruh|dimarahi|disalahkan|dicuekin)\b/g) || []).length;
  if (passive > 0) scores.push(Math.max(0, 2.5 - passive * 0.5));

  if (scores.length === 0) return 2.5;
  const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
  return Math.round(Math.max(0, Math.min(5, avg)) * 10) / 10;
}

// ===== DIMENSION 4: COGNITIVE DISTORTION =====
export function deteksiCognitiveDistortion(preprocessed) {
  const { cleaned } = preprocessed;
  const detected = [];

  for (const [name, config] of Object.entries(COGNITIVE_DISTORTIONS)) {
    for (const trigger of config.triggers) {
      if (cleaned.includes(trigger)) {
        detected.push({
          type: name,
          trigger,
          edukasi: config.edukasi,
          severity: config.severity
        });
        break; // one match per type is enough
      }
    }
  }

  const cdi = detected.length === 0 ? 0 : Math.min(1, detected.reduce((s, d) => s + d.severity, 0) / 3);
  return { cdi: Math.round(cdi * 100) / 100, detected };
}

// ===== DIMENSION 5: SOCIAL CONNECTION =====
export function hitungSocialConnection(preprocessed) {
  const { cleaned, tokens } = preprocessed;
  let scores = [];

  for (const [kata, skor] of Object.entries(CONNECTED_WORDS)) {
    if (cleaned.includes(kata)) scores.push(skor);
  }
  for (const [kata, skor] of Object.entries(ISOLATED_WORDS)) {
    if (cleaned.includes(kata)) scores.push(skor);
  }

  // Pronoun ratio
  const singular = tokens.filter(t => ['aku','saya','gue','gw','ku','aku'].includes(t)).length;
  const plural = tokens.filter(t => ['kita','kami','kita semua'].includes(t)).length;
  const others = tokens.filter(t => ['dia','mereka','orang','teman','sahabat'].includes(t)).length;

  if (tokens.length > 0) {
    const socialRatio = (plural + others) / Math.max(1, singular + plural + others);
    scores.push(socialRatio * 2 - 1); // map 0-1 to -1 to +1
  }

  if (scores.length === 0) return 0;
  const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
  return Math.round(Math.max(-1, Math.min(1, avg)) * 100) / 100;
}

// ===== JWI COMPOSITE SCORE =====
export function hitungJWI(valensi, arousal, dominance, cdi, social) {
  // Normalize to 0-100
  const V = (valensi + 1) / 2 * 100;
  const A = arousalOptimalCurve(arousal);
  const D = (dominance / 5) * 100;
  const C = (1 - cdi) * 100;
  const S = (social + 1) / 2 * 100;

  // Weighted composite
  const jwi = V * 0.25 + A * 0.15 + D * 0.25 + C * 0.20 + S * 0.15;
  return Math.round(Math.max(0, Math.min(100, jwi)) * 10) / 10;
}

function arousalOptimalCurve(arousal) {
  const optimal = 2.8;
  const spread = 2.0;
  return 100 * Math.exp(-Math.pow(arousal - optimal, 2) / (2 * spread * spread));
}

export function getJWIZona(jwi) {
  if (jwi >= 80) return { zona: 'hijau', label: 'Flourishing', color: 'var(--zona-hijau)', bg: 'var(--zona-hijau-bg)', emoji: '🟢' };
  if (jwi >= 60) return { zona: 'kuning', label: 'Functioning', color: 'var(--zona-kuning)', bg: 'var(--zona-kuning-bg)', emoji: '🟡' };
  if (jwi >= 40) return { zona: 'oranye', label: 'Struggling', color: 'var(--zona-oranye)', bg: 'var(--zona-oranye-bg)', emoji: '🟠' };
  if (jwi >= 20) return { zona: 'merah', label: 'In Distress', color: 'var(--zona-merah)', bg: 'var(--zona-merah-bg)', emoji: '🔴' };
  return { zona: 'kritis', label: 'Crisis', color: 'var(--zona-kritis)', bg: 'var(--zona-kritis-bg)', emoji: '⚫' };
}

// ===== RED FLAG DETECTION =====
export function detectRedFlags(preprocessed, moodMap) {
  const { cleaned } = preprocessed;
  const flags = [];

  const CRISIS = {
    tier_1: ["bunuh diri","mau mati","pengen mati","capek hidup","end it all","gak mau hidup",
      "mau hilang selamanya","lebih baik mati","gak ada alasan hidup","dunia lebih baik tanpa aku"],
    tier_2: ["mau nyakitin diri","self harm","gak kuat lagi","menyerah sama hidup",
      "gak ada harapan","percuma hidup","nobody cares","gak ada yang peduli"],
    tier_3: ["capek banget sama semuanya","gak ada gunanya apa-apa",
      "mau tidur terus gak bangun","pengen hilang aja","bodo amat sama semuanya"]
  };

  for (const [tier, keywords] of Object.entries(CRISIS)) {
    for (const kw of keywords) {
      if (cleaned.includes(kw)) {
        flags.push({ tier, keyword: kw });
      }
    }
  }

  // Pattern-based
  if (moodMap && moodMap.arousal < 1.5 && moodMap.valensi < -0.5) {
    flags.push({ tier: 'pattern', type: 'low_arousal_negative' });
  }
  if (moodMap && moodMap.dominance < 1.0) {
    flags.push({ tier: 'pattern', type: 'very_low_dominance' });
  }

  // Determine level
  if (flags.some(f => f.tier === 'tier_1')) return { level: 4, flags, label: 'CRISIS' };
  if (flags.some(f => f.tier === 'tier_2') || flags.length >= 4) return { level: 3, flags, label: 'ALERT' };
  if (flags.some(f => f.tier === 'tier_3') || flags.length >= 2) return { level: 2, flags, label: 'CONCERN' };
  if (flags.length >= 1) return { level: 1, flags, label: 'WATCH' };
  return { level: 0, flags: [], label: 'NORMAL' };
}

// ===== FULL ANALYSIS PIPELINE =====
export function analyzeEntry(text) {
  const preprocessed = preprocess(text);
  const { score: valensi, emotions } = hitungValensi(preprocessed);
  const arousal = hitungArousal(preprocessed);
  const dominance = hitungDominance(preprocessed);
  const { cdi, detected: distortions } = deteksiCognitiveDistortion(preprocessed);
  const social = hitungSocialConnection(preprocessed);
  const jwi = hitungJWI(valensi, arousal, dominance, cdi, social);
  const zona = getJWIZona(jwi);

  const moodMap = { valensi, arousal, dominance, cdi, social };
  const redFlags = detectRedFlags(preprocessed, moodMap);

  // Generate profile interpretation
  const profil = generateProfil(moodMap, zona, distortions);

  return {
    valensi, arousal, dominance, cdi, social, jwi, zona,
    emotions, distortions, redFlags, profil,
    wordCount: preprocessed.stats.wordCount
  };
}

function generateProfil(m, zona, distortions) {
  const parts = [];

  // Valence interpretation
  if (m.valensi > 0.3) parts.push('Tulisanmu menunjukkan nuansa emosi yang cukup positif.');
  else if (m.valensi > -0.1) parts.push('Emosi dalam tulisanmu cukup netral — ada campuran rasa.');
  else if (m.valensi > -0.5) parts.push('Ada beban emosional dalam tulisanmu hari ini.');
  else parts.push('Tulisanmu menunjukkan emosi yang cukup berat.');

  // Arousal
  if (m.arousal > 4) parts.push('Energi emosionalmu sangat tinggi — ada intensitas yang kuat.');
  else if (m.arousal < 1.5) parts.push('Energimu terasa sangat rendah. Ini perlu diperhatikan.');

  // Dominance
  if (m.dominance > 3.5) parts.push('Kamu merasa cukup berdaya dan punya kendali.');
  else if (m.dominance < 1.5) parts.push('Kamu mungkin merasa kurang berdaya atas situasimu.');

  // Social
  if (m.social > 0.3) parts.push('Ada koneksi sosial yang cukup dalam tulisanmu.');
  else if (m.social < -0.3) parts.push('Kamu mungkin merasa kurang terhubung dengan orang sekitar.');

  // Cognitive distortions
  if (distortions.length > 0) {
    parts.push(`Terdeteksi ${distortions.length} pola pikir yang mungkin mempengaruhi perasaanmu.`);
  }

  return parts.join(' ');
}

// ===== PROMPTS ENGINE =====
export function pilihPrompt(moodMap, tren) {
  const PROMPTS = {
    gentle: [
      "Apa yang ada di pikiranmu hari ini?",
      "Ceritakan satu momen dari hari ini.",
      "Bagaimana harimu? Mulai dari mana saja.",
      "Apa yang paling kamu rasakan saat ini?",
      "Kalau hari ini punya warna, warna apa?"
    ],
    difficult: [
      "Hari ini terasa berat? Tidak apa-apa. Tulis saja apa adanya.",
      "Kamu tidak perlu menyusun kata-kata yang bagus. Tulis saja.",
      "Apa yang paling terasa berat hari ini?",
      "Tidak perlu menjelaskan segalanya. Cukup tulis apa yang ada.",
      "Terkadang cukup menulis satu kata. Apa kata itu?"
    ],
    reframe: [
      "Apakah benar-benar selalu begitu, atau ada pengecualian?",
      "Apa bukti yang mendukung pikiran ini? Dan yang bertentangan?",
      "Kalau temanmu cerita hal yang sama, apa yang akan kamu bilang?",
      "5 tahun dari sekarang, bagaimana kamu melihat situasi ini?"
    ],
    gratitude: [
      "Satu hal kecil yang tidak buruk hari ini?",
      "Ada momen singkat yang membuatmu sedikit tersenyum?",
      "Siapa satu orang yang kamu syukuri ada di hidupmu?"
    ],
    compassion: [
      "Apakah kamu sudah cukup baik ke diri sendiri hari ini?",
      "Apa satu hal yang bisa kamu maafkan dari dirimu hari ini?",
      "Kalau teman baikmu mengalami ini, apa yang akan kamu bilang?"
    ],
    future: [
      "Apa yang ingin kamu bawa ke minggu depan?",
      "Satu langkah kecil yang bisa kamu ambil besok?",
      "Apa yang ingin kamu tinggalkan dari minggu ini?"
    ]
  };

  let kategori = 'gentle';
  if (moodMap && moodMap.valensi < -0.4) kategori = 'difficult';
  else if (moodMap && moodMap.cdi > 0.5) kategori = 'reframe';
  else if (tren === 'recovery') kategori = 'future';
  else if (moodMap && moodMap.valensi > 0.3) kategori = 'gratitude';

  const prompts = PROMPTS[kategori];
  return prompts[Math.floor(Math.random() * prompts.length)];
}

// ===== SUGGESTIONS ENGINE =====
export function generateSaran(moodMap, redFlags) {
  if (redFlags && redFlags.level >= 4) return { type: 'crisis', saran: null };
  if (redFlags && redFlags.level >= 3) return { type: 'alert', saran: null };

  const AKTIVITAS = [
    { nama: "Jalan santai 15 menit 🚶", untuk: ["fatigue","stress","low_arousal"], effort: 1, emoji: "🚶" },
    { nama: "Hubungi satu orang yang kamu percaya 📞", untuk: ["isolation","loneliness"], effort: 3, emoji: "📞" },
    { nama: "Grounding 5-4-3-2-1: Lihat 5, Dengar 4, Sentuh 3, Cium 2, Rasa 1", untuk: ["anxiety","panic","overwhelm"], effort: 1, emoji: "🧘" },
    { nama: "Tarik napas 4 detik, tahan 7, buang 8", untuk: ["anxiety","high_arousal"], effort: 1, emoji: "🌬️" },
    { nama: "Tulis 3 hal kecil yang tidak buruk hari ini", untuk: ["mild_negative","all_or_nothing"], effort: 1, emoji: "📝" },
    { nama: "30 menit tanpa layar sebelum tidur", untuk: ["insomnia","fatigue"], effort: 2, emoji: "📵" },
    { nama: "Dengarkan lagu favoritmu 🎵", untuk: ["sadness","fatigue","stress"], effort: 1, emoji: "🎵" },
    { nama: "Minum air putih segelas penuh 💧", untuk: ["fatigue","stress"], effort: 1, emoji: "💧" },
    { nama: "Tulis surat untuk dirimu yang akan datang ✉️", untuk: ["growth","reflection"], effort: 2, emoji: "✉️" },
    { nama: "Peregangan ringan 5 menit", untuk: ["fatigue","stress","pain"], effort: 1, emoji: "🤸" }
  ];

  // Determine primary issue
  let issues = [];
  if (moodMap.valensi < -0.5) issues.push("stress","sadness");
  if (moodMap.arousal < 1.5) issues.push("fatigue","low_arousal");
  if (moodMap.arousal > 4) issues.push("anxiety","high_arousal");
  if (moodMap.social < -0.3) issues.push("isolation","loneliness");
  if (moodMap.cdi > 0.5) issues.push("all_or_nothing","mild_negative");
  if (issues.length === 0) issues.push("reflection","growth");

  const relevan = AKTIVITAS.filter(a => a.untuk.some(u => issues.includes(u)));
  const saran = relevan.length > 0 ? relevan[Math.floor(Math.random() * relevan.length)] : AKTIVITAS[0];

  // Tone
  let prefix = '';
  if (moodMap.valensi < -0.7) {
    prefix = 'Kedengarannya hari ini sangat berat. Terima kasih sudah menuliskannya. 💛\n\nKalau kamu mau, ada satu hal kecil yang mungkin bisa membantu:';
  } else if (moodMap.valensi < -0.3) {
    prefix = 'Mau coba sesuatu yang ringan?';
  } else if (moodMap.valensi > 0.3) {
    prefix = 'Hari yang baik! Ada yang ingin kamu ingat dari hari ini untuk hari-hari yang lebih berat?';
  } else {
    prefix = 'Ini mungkin bisa membantu:';
  }

  return { type: 'suggestion', prefix, saran };
}
