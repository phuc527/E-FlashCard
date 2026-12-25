import { findCard } from '../data/decks.js';

// 3.3 bước 5 "Ôn lại": hộp Leitner – thẻ nhớ được lên hộp, khoảng cách ôn tăng dần.
const DAY = 86400000;
export const INTERVAL_DAYS = [0, 1, 3, 7, 14, 30]; // index = box after answering
const KEY = 'efc-review-v1';

export function nextState(prev, remembered, now = Date.now()) {
  // Học lại thẻ chưa đến hạn thì không lên hộp (chặn học dồn nhảy thẳng lên hộp 5).
  if (remembered && prev && prev.due > now) return { ...prev, seen: (prev.seen || 0) + 1 };
  const box = remembered ? Math.min((prev?.box || 0) + 1, 5) : 1;
  const days = remembered ? INTERVAL_DAYS[box] : 0;
  return { box, due: now + days * DAY, seen: (prev?.seen || 0) + 1 };
}

export function dueKeys(state, now = Date.now()) {
  return Object.keys(state).filter((k) => state[k].due <= now);
}

// Bỏ qua thẻ không còn trong bộ nào, để số thẻ cần ôn luôn khớp với thẻ thật.
export function loadReview(storage = globalThis.localStorage) {
  try {
    const saved = JSON.parse(storage.getItem(KEY)) || {};
    return Object.fromEntries(Object.entries(saved).filter(([key]) => findCard(key)));
  } catch {
    return {};
  }
}

export function recordReview(cardKey, remembered, storage = globalThis.localStorage) {
  const state = loadReview(storage);
  state[cardKey] = nextState(state[cardKey], remembered);
  storage.setItem(KEY, JSON.stringify(state));
  return state;
}
