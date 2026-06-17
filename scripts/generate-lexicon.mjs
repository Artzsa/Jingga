import { readFileSync, writeFileSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import OpenAI from 'openai';
import 'dotenv/config';

const __dirname = dirname(fileURLToPath(import.meta.url));
const LEXICON_PATH = resolve(__dirname, '../src/engine/lexicon.js');

const openai = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY,
  baseURL: 'https://api.deepseek.com',
});

async function loadExisting() {
  const lexicon = await import(pathToFileURL(resolve(__dirname, '../src/engine/lexicon.js')));

  const sections = {};
  for (const [name, data] of Object.entries(lexicon)) {
    if (name === 'SLANG_MAP') {
      sections[name] = { ...data };
    } else if (Array.isArray(data)) {
      sections[name] = {};
      data.forEach((v, i) => { sections[name][`_${i}`] = v; });
    } else if (typeof data === 'object' && data !== null) {
      sections[name] = {};
      for (const [k, v] of Object.entries(data)) {
        if (typeof v === 'object' && v !== null && v.triggers) {
          sections[name][k] = {
            triggers: [...v.triggers],
            edukasi: v.edukasi,
            severity: v.severity,
          };
        } else if (Array.isArray(v)) {
          sections[name][k] = [...v];
        } else {
          sections[name][k] = v;
        }
      }
    }
  }
  return sections;
}

function serializeLexicon(sections) {
  const lines = [];
  lines.push('// === JINGGA INDONESIAN EMOTION LEXICON ===');
  lines.push('// Auto-enriched with AI-generated vocabulary');
  lines.push('');

  const order = [
    'LEXICON_POSITIF',
    'LEXICON_NEGATIF',
    'INTENSIFIER',
    'NEGATION',
    'FRASA_KHUSUS',
    'SLANG_MAP',
    'KATA_HIGH_AROUSAL',
    'KATA_LOW_AROUSAL',
    'HIGH_DOMINANCE',
    'LOW_DOMINANCE',
    'CONNECTED_WORDS',
    'ISOLATED_WORDS',
    'COGNITIVE_DISTORTIONS',
  ];

  for (const name of order) {
    if (!sections[name]) continue;
    const data = sections[name];

    if (name === 'NEGATION') {
      lines.push(`export const ${name} = [`);
      const vals = Object.values(data);
      lines.push('  ' + vals.map(v => `"${v}"`).join(','));
      lines.push('];');
      lines.push('');
      continue;
    }

    if (name === 'COGNITIVE_DISTORTIONS') {
      lines.push(`export const ${name} = {`);
      const keys = Object.keys(data);
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        const v = data[k];
        lines.push(`  ${k}: {`);
        lines.push(`    triggers:["${v.triggers.join('","')}"],`);
        lines.push(`    edukasi:"${v.edukasi}",`);
        lines.push(`    severity:${v.severity}`);
        lines.push(`  }${i < keys.length - 1 ? ',' : ''}`);
      }
      lines.push('};');
      lines.push('');
      continue;
    }

    if (name === 'FRASA_KHUSUS') {
      lines.push(`export const ${name} = {`);
      const keys = Object.keys(data);
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        const v = data[k];
        if (Array.isArray(v)) {
          lines.push(`  "${k}":[${v[0]},"${v[1]}","${v[2]}"],`);
        }
      }
      lines.push('};');
      lines.push('');
      continue;
    }

    lines.push(`export const ${name} = {`);
    const keys = Object.keys(data);
    const chunks = [];
    let currentChunk = '';
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const v = data[k];
      let entry;
      if (Array.isArray(v)) {
        entry = `"${k}":[${v[0]},"${v[1]}"]`;
      } else if (typeof v === 'string') {
        entry = `"${k}":"${v}"`;
      } else {
        entry = `"${k}":${v}`;
      }
      if (currentChunk.length + entry.length + 4 > 110) {
        chunks.push(currentChunk);
        currentChunk = '';
      }
      currentChunk += (currentChunk ? ',' : '  ') + entry;
    }
    if (currentChunk) chunks.push(currentChunk);
    lines.push(chunks.join(',\n'));
    lines.push('};');
    lines.push('');
  }

  return lines.join('\n');
}

async function callAI(prompt) {
  const resp = await openai.chat.completions.create({
    model: 'deepseek-chat',
    messages: [
      {
        role: 'system',
        content: 'Kamu adalah ahli linguistik Bahasa Indonesia. Berikan response dalam format JSON array saja, tanpa markdown, tanpa penjelasan lain.',
      },
      { role: 'user', content: prompt },
    ],
    temperature: 0.7,
    max_tokens: 2000,
  });

  let text = resp.choices[0].message.content.trim();
  text = text.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
  return JSON.parse(text);
}

function buildPromptForSection(name, sectionData) {
  const examples = Object.entries(sectionData).slice(0, 10);

  switch (name) {
    case 'LEXICON_POSITIF': {
      return `Berikan 25 kata/frasa Bahasa Indonesia untuk LEXICON POSITIF.

MAKNA KATEGORI:
- joy: senang, happy, excited — perasaan positif ringan hingga besar
- love: cinta, sayang, rindu — afeksi terhadap orang/sesuatu
- gratitude: bersyukur, betterima kasih — apresiasi
- relief: lega, untung — setelah bebas dari beban
- pride: bangga — pencapaian, harga diri
- peace: tenang, damai, nyaman — ketenangan batin
- hope: harapan, optimis — masa depan, kemungkinan baik
- amusement: lucu, terhibur — humor, candaan
- comfort: hangat, diterima — rasa aman
- admiration: kagum — apresiasi tinggi

Skor valence 0.1 (ringan) sampai 0.9 (sangat positif).
FORMAT JSON: [["kata", skor, "kategori"], ...]
Contoh: ${JSON.stringify(examples.map(([k, v]) => [k, v[0], v[1]]))}
Syarat: bahasa sehari-hari, slang, variasi daerah (Jawa, Betawi, Sunda, Minang), English umum (happy, grateful). Jangan duplikat.`;
    }

    case 'LEXICON_NEGATIF': {
      return `Berikan 30 kata/frasa Bahasa Indonesia untuk LEXICON NEGATIF.

MAKNA KATEGORI:
- sadness: sedih, murung — kehilangan, kekecewaan dalam
- anger: marah, kesal — frustrasi, ketidakadilan
- fear: takut — ancaman, bahaya
- anxiety: cemas, gelisah, panik — khawatir berlebih, overthinking
- fatigue: capek, lelah — kehabisan energi fisik/mental
- shame: malu, minder — evaluasi diri negatif
- pain: sakit, perih — fisik atau emosional
- emptiness: hampa, kosong — kehilangan makna
- loneliness: kesepian — kurang koneksi sosial
- disgust: muak, jijik — penolakan kuat
- despair: putus asa — kehilangan harapan total
- boredom: bosan, jenuh — kurang stimulasi
- guilt: bersalah — tanggung jawab berlebih
- annoyance: gondok, jengkel — versi ringan dari anger
- overwhelm: kewalahan — terlalu banyak tekanan
- apathy: males, bodo amat — masa bodoh, cuek
- confusion: bingung, galau — tidak pasti, ambigu

Skor valence -0.1 (ringan) sampai -0.9 (sangat negatif).
FORMAT JSON: [["kata", skor, "kategori"], ...]
Contoh: ${JSON.stringify(examples.map(([k, v]) => [k, v[0], v[1]]))}
Syarat: bahasa sehari-hari, slang, termasuk makian ringan, variasi daerah. Jangan duplikat.`;
    }

    case 'INTENSIFIER': {
      return `Berikan 15 kata/frasa INTENSIFIER Bahasa Indonesia.

PANDUAN SKOR:
- multiplier > 1: KATA PENGUAT (sangat, banget, luar biasa)
- multiplier < 1: KATA PELEMAH (agak, sedikit, lumayan)
- 1.8-2.0: penguat sangat kuat (kebangetan, parah pol)
- 1.3-1.7: penguat sedang (sangat, banget, super)
- 0.4-0.6: pelemah ringan (sedikit, rada, agak)

FORMAT JSON: [["kata", multiplier], ...]
Contoh: ${JSON.stringify(Object.entries(sectionData).slice(0, 8))}
Syarat: termasuk slang chat (bgt, pol, poll), bahasa sehari-hari. Jangan duplikat.`;
    }

    case 'NEGATION': {
      return `Berikan 10 kata NEGASI Bahasa Indonesia (kata penyangkalan).
Contoh: tidak, bukan, belum, jangan, tanpa.
FORMAT JSON: ["kata1", "kata2", ...]
Contoh: ${JSON.stringify(examples.map(([k, v]) => v))}
Syarat: termasuk variasi informal, singkatan chat (gk, ga, tdk). Jangan duplikat.`;
    }

    case 'SLANG_MAP': {
      return `Berikan 50 pasangan slang → formal Bahasa Indonesia.

Slang yang sering dipakai di chat, sosmed (Threads, X, TikTok), percakapan sehari-hari.
Termasuk: singkatan (yg, dgn, krn), alay (bgt, bngt, mksh), 
English yang di-Indo-kan (pls, thx, ty), variasi pelafalan (udh, klo, aj),
istilah gaul viral (gercep, woles, kepo, gabut).

FORMAT JSON: [["slang", "formal"], ...]
Contoh: ${JSON.stringify(examples.map(([k, v]) => [k, v]))}
Jangan duplikat.`;
    }

    case 'KATA_HIGH_AROUSAL': {
      return `Berikan 20 kata/frasa Bahasa Indonesia dengan AROUSAL TINGGI.

MAKNA: Emosi yang terasa INTENS, meledak-ledak, berenergi tinggi.
- 5.0: paling intens — panik, histeris, murka, mengamuk
- 4.0-4.9: sangat intens — marah, frustrasi, shock, gila, sial
- 3.5-3.9: cukup intens — kaget, geregetan, heboh, gawat
- Termasuk: makian ringan (anjir, bangke, tolol), ekspresi kaget (kaget, shock),
  kegembiraan ekstrem (excited, histeris), kemarahan besar (murka, mengamuk)

FORMAT JSON: [["kata", skor], ...]
Contoh: ${JSON.stringify(examples.map(([k, v]) => [k, v]))}
Syarat: bahasa sehari-hari, slang, variasi daerah. Jangan duplikat.`;
    }

    case 'KATA_LOW_AROUSAL': {
      return `Berikan 15 kata/frasa Bahasa Indonesia dengan AROUSAL RENDAH.

MAKNA: Emosi yang DATAR, lesu, tanpa energi.
- 0.5-1.0: sangat rendah — mati rasa, apatis, hampa, bodo amat
- 1.0-1.5: rendah — lesu, loyo, males, ngantuk, pasrah
- 1.5-2.0: agak rendah — bosan, jenuh, monoton, biasa aja
- TERMASUK: ekspresi kelelahan, kebosanan, ketidakpedulian, kepasrahan

FORMAT JSON: [["kata", skor], ...]
Contoh: ${JSON.stringify(examples.map(([k, v]) => [k, v]))}
Syarat: bahasa sehari-hari. Jangan duplikat.`;
    }

    case 'HIGH_DOMINANCE': {
      return `Berikan 20 kata/frasa Bahasa Indonesia dengan DOMINANCE TINGGI.

MAKNA: Kata yang mencerminkan KENDALI, KEPUTUSAN, RASA BERDAYA.
- 5.0: paling berdaya — berhasil, aku putuskan
- 4.0-4.9: sangat berdaya — aku tolak, aku bilang, melawan
- 3.0-3.9: cukup berdaya — aku coba, langkah, berusaha
- Frasa "aku [verb aktif]" menunjukkan agensi tinggi
- Kata kerja aktif (memutuskan, memilih, menolak, mengatasi, bangkit)

FORMAT JSON: [["kata/frasa", skor], ...]
Contoh: ${JSON.stringify(examples.map(([k, v]) => [k, v]))}
Syarat: termasuk frasa "aku [verb]". Jangan duplikat.`;
    }

    case 'LOW_DOMINANCE': {
      return `Berikan 15 kata/frasa Bahasa Indonesia dengan DOMINANCE RENDAH.

MAKNA: Kata yang mencerminkan KETIDAKBERDAYAAN, KETERPAKSAAN.
- 0.5-1.0: paling tidak berdaya — tak berdaya, gak bisa apa-apa, helpless
- 1.0-1.5: sangat tidak berdaya — terpaksa, pasrah, menyerah, terjebak
- 1.5-2.0: agak tidak berdaya — harus, dikendalikan, kalah
- Kata pasif (di- prefix) — dipaksa, disalahkan, dikontrol
- Frasa "gak bisa", "gak ada pilihan", "terpaksa"

FORMAT JSON: [["kata/frasa", skor], ...]
Contoh: ${JSON.stringify(examples.map(([k, v]) => [k, v]))}
Syarat: termasuk frasa pasif. Jangan duplikat.`;
    }

    case 'CONNECTED_WORDS': {
      return `Berikan 20 kata/frasa Bahasa Indonesia untuk KONEKSI SOSIAL POSITIF.

MAKNA: Kata tentang KEBERSAMAAN, DUKUNGAN, KELUARGA, PERTEMANAN.
- 0.7: sangat terhubung — sahabat, keluarga, komunitas, support
- 0.5-0.6: terhubung — teman, kakak, pacar, curhat, bersama
- 0.3-0.4: sedikit terhubung — tetangga, rekan, kenalan
- Panggilan sayang, istilah pertemanan, istilah keluarga

FORMAT JSON: [["kata", skor], ...]
Contoh: ${JSON.stringify(examples.map(([k, v]) => [k, v]))}
Syarat: termasuk bahasa gaul (doi, gebetan, bestie). Jangan duplikat.`;
    }

    case 'ISOLATED_WORDS': {
      return `Berikan 20 kata/frasa Bahasa Indonesia untuk ISOLASI.

MAKNA: Kata tentang KESENDIRIAN, DIABAIKAN, TIDAK DIPEDULIKAN.
- -0.8 sampai -0.7: sangat terisolasi — gak punya siapa-siapa, nobody cares
- -0.6 sampai -0.5: terisolasi — ditinggal, diabaikan, sendirian
- -0.4 sampai -0.3: sedikit terisolasi — aku sendiri, simpan sendiri
- Frasa "gak ada yang...", "sendiri..." menunjukkan isolasi

FORMAT JSON: [["kata/frasa", skor], ...]
Contoh: ${JSON.stringify(examples.map(([k, v]) => [k, v]))}
Syarat: termasuk ekspresi "gak ada yang ...". Jangan duplikat.`;
    }

    case 'FRASA_KHUSUS': {
      const flagTypes = [...new Set(Object.values(sectionData).map(v => v[2]))];
      const cats = [...new Set(Object.values(sectionData).map(v => v[1]))];
      return `Berikan 15 frasa khusus Bahasa Indonesia untuk deteksi kondisi mental.

FLAG:
- RED_FLAG: frasa yg mengindikasikan krisis — prioritaskan yg ringan-moderat (kelelahan, putus asa, isolasi). JANGAN beri frasa bunuh diri — itu sudah lengkap.
- WATCH: frasa yg butuh perhatian — resignasi, supresi, apatis
- POSITIVE_COPING: mekanisme sehat — reframing, growth, silver lining
- PROTECTIVE: frasa protektif — koneksi, agency, effort

KATEGORI: ${cats.join(', ')}
Skor: negatif untuk RED_FLAG/WATCH, positif untuk POSITIVE_COPING/PROTECTIVE.

FORMAT JSON: [["frasa", skor, "kategori", "flag"], ...]
Contoh: ${JSON.stringify(examples.map(([k, v]) => [k, v[0], v[1], v[2]]))}
Syarat: frasa natural, sehari-hari, seperti orang beneran ngomong. JANGAN duplikat.`;
    }

    default:
      return null;
  }
}

function generateTriggersPrompt(existing) {
  return `Berikan trigger phrases tambahan untuk Cognitive Distortion "all_or_nothing" (pikiran hitam-putih, kata absolut seperti selalu/tidak pernah).
Contoh existing: ${JSON.stringify(existing.triggers)}
FORMAT: ["frasa1", "frasa2", ...]
Berikan 15 frasa baru dalam Bahasa Indonesia. Jangan duplikat.`;
}

async function processSection(name, sections, existing) {
  const prompt = buildPromptForSection(name, existing);
  if (!prompt) return;

  process.stdout.write(`  ${name}... `);
  try {
    const result = await callAI(prompt);

    let added = 0;
    if (name === 'NEGATION') {
      const existingVals = new Set(Object.values(existing).map(v => String(v).toLowerCase()));
      for (const item of result) {
        const clean = String(item).toLowerCase().trim();
        if (!existingVals.has(clean)) {
          existing[`_${Object.keys(existing).length}`] = clean;
          existingVals.add(clean);
          added++;
        }
      }
    } else if (name === 'SLANG_MAP') {
      for (const [slang, formal] of result) {
        if (!existing[slang]) {
          existing[slang] = formal;
          added++;
        }
      }
    } else if (name === 'FRASA_KHUSUS') {
      for (const [frasa, skor, kategori, flag] of result) {
        if (!existing[frasa]) {
          existing[frasa] = [skor, kategori, flag];
          added++;
        }
      }
    } else if (name === 'KATA_HIGH_AROUSAL' || name === 'KATA_LOW_AROUSAL' ||
               name === 'HIGH_DOMINANCE' || name === 'LOW_DOMINANCE' ||
               name === 'CONNECTED_WORDS' || name === 'ISOLATED_WORDS') {
      for (const [kata, skor] of result) {
        if (!existing[kata]) {
          existing[kata] = skor;
          added++;
        }
      }
    } else if (name === 'INTENSIFIER') {
      for (const [kata, mult] of result) {
        if (!existing[kata]) {
          existing[kata] = mult;
          added++;
        }
      }
    } else {
      for (const [kata, skor, kategori] of result) {
        if (!existing[kata]) {
          existing[kata] = [skor, kategori];
          added++;
        }
      }
    }

    console.log(`+${added} kata baru`);
  } catch (err) {
    console.log(`ERROR: ${err.message}`);
  }
}

async function processCognitiveDistortions(sections) {
  const cd = sections['COGNITIVE_DISTORTIONS'];
  if (!cd) return;

  for (const [typeName, config] of Object.entries(cd)) {
    process.stdout.write(`  CD: ${typeName}... `);
    try {
      const prompt = `Berikan 15 trigger phrases tambahan untuk Cognitive Distortion "${typeName}" dalam Bahasa Indonesia.
Contoh existing: ${JSON.stringify(config.triggers)}
FORMAT: ["frasa1", "frasa2", ...]
Berikan frasa baru yang natural dalam percakapan sehari-hari. Jangan duplikat.`;

      const result = await callAI(prompt);
      let added = 0;
      for (const item of result) {
        const clean = item.toLowerCase().trim();
        if (!config.triggers.includes(clean)) {
          config.triggers.push(clean);
          added++;
        }
      }
      console.log(`+${added} trigger`);
    } catch (err) {
      console.log(`ERROR: ${err.message}`);
    }
  }
}

async function main() {
  console.log('📖 Loading existing lexicon...');
  const sections = await loadExisting();
  console.log(`   ${Object.keys(sections).length} sections loaded`);

  for (const [name, data] of Object.entries(sections)) {
    const size = typeof data === 'object' ? Object.keys(data).length : 0;
    console.log(`   ${name}: ${size} entries`);
  }
  console.log('');

  for (const name of Object.keys(sections)) {
    if (name === 'COGNITIVE_DISTORTIONS') continue;
    await processSection(name, sections, sections[name]);
    await new Promise(r => setTimeout(r, 500));
  }

  console.log('');
  console.log('🧠 Processing Cognitive Distortions triggers...');
  await processCognitiveDistortions(sections);

  console.log('');
  console.log('✍️  Writing enriched lexicon...');
  const newContent = serializeLexicon(sections);
  writeFileSync(LEXICON_PATH, newContent, 'utf-8');

  console.log('✅ Done! New lexicon written to src/engine/lexicon.js');

  for (const [name, data] of Object.entries(sections)) {
    const size = typeof data === 'object' ? Object.keys(data).length : 0;
    console.log(`   ${name}: ${size} entries`);
  }
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
