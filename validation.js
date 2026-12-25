// Правила валідації. Функції не залежать ні від HTTP, ні від DOM,
// тому їх можна перевіряти без запуску сервера.

export const TITLE_MIN = 4;
export const TITLE_MAX = 60;
export const MINUTES_MIN = 1;
export const MINUTES_MAX = 240;

// Повертає назву без крайніх пробілів (3–60 кодових одиниць) або null.
export function normalizeTitle(value) {
  if (typeof value !== 'string') return null;
  const title = value.trim();
  return title.length >= TITLE_MIN && title.length <= TITLE_MAX
    ? title : null;
}

// Повертає час приготування (ціле число 1–240) або null.
// Перевіряються тип, скінченність і цілочисельність значення.
export function normalizeMinutes(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  if (!Number.isInteger(value)) return null;
  return value >= MINUTES_MIN && value <= MINUTES_MAX ? value : null;
}
