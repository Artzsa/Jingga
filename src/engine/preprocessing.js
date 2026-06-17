// === JINGGA NLP PREPROCESSING ===
import { SLANG_MAP } from './lexicon.js';

export function preprocess(text) {
  if (!text || typeof text !== 'string') return { tokens: [], original: '', sentences: [], stats: {} };
  const original = text;
  const stats = {
    exclamationCount: (text.match(/!/g) || []).length,
    capsRatio: computeCapsRatio(text),
    avgWordsPerSentence: 0,
    elongations: detectElongation(text),
    emojiCount: countEmoji(text),
    wordCount: 0
  };
  const sentences = text.split(/[.!?。]+/).map(s => s.trim()).filter(Boolean);
  stats.avgWordsPerSentence = sentences.length > 0
    ? sentences.reduce((sum, s) => sum + s.split(/\s+/).length, 0) / sentences.length
    : 0;
  let cleaned = text.toLowerCase();
  cleaned = normalizeElongation(cleaned);
  cleaned = normalizeSlang(cleaned);
  const tokens = tokenize(cleaned);
  stats.wordCount = tokens.length;
  return { tokens, original, sentences, stats, cleaned };
}

function tokenize(text) {
  return text.split(/[\s,;:'"()\[\]{}\-–—\/\\]+/)
    .map(t => t.replace(/^[.!?]+|[.!?]+$/g, ''))
    .filter(t => t.length > 0);
}

function normalizeSlang(text) {
  let result = text;
  const sortedKeys = Object.keys(SLANG_MAP).sort((a, b) => b.length - a.length);
  for (const slang of sortedKeys) {
    const regex = new RegExp(`\\b${escapeRegex(slang)}\\b`, 'gi');
    result = result.replace(regex, SLANG_MAP[slang]);
  }
  return result;
}

function normalizeElongation(text) {
  return text.replace(/(.)\1{2,}/g, '$1$1');
}

function detectElongation(text) {
  const matches = text.match(/(.)\1{2,}/gi) || [];
  return matches.length;
}

function computeCapsRatio(text) {
  const letters = text.replace(/[^a-zA-Z]/g, '');
  if (letters.length === 0) return 0;
  const upper = letters.replace(/[^A-Z]/g, '').length;
  return upper / letters.length;
}

function countEmoji(text) {
  const emojiRegex = /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2702}-\u{27B0}\u{FE00}-\u{FE0F}\u{1F900}-\u{1F9FF}\u{200D}\u{20E3}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu;
  return (text.match(emojiRegex) || []).length;
}

function escapeRegex(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
