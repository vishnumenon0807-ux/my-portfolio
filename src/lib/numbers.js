// Splits "77 to 93%" into the text before the last number, the number, and the text after it,
// so the number can count up while the words stay put.
export function splitNumber(text) {
  const m = String(text).match(/^(.*?)(\d+(?:\.\d+)?)(\D*)$/);
  if (!m) return null;
  const [, pre, num, suf] = m;
  return { pre, num: parseFloat(num), dec: (num.split('.')[1] || '').length, suf };
}
