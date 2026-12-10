export const parseEmotions = (str: string | null) => {
  if (!str) return [];

  const array = String(str)
    .split(',')
    .map(item => item.trim());
  const set = new Set(array.filter(Boolean));

  return Array.from(set);
};
