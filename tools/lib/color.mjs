// Shared sRGB / WCAG 2.x luminance and contrast primitives (zero dependencies).
export const HEX = /^#[0-9a-f]{6}$/i;

export const srgbToLin = v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
export const linToSrgb = v => (v <= 0.0031308 ? 12.92 * v : 1.055 * (v ** (1 / 2.4)) - 0.055);

export function hexToLinearRGB(hex) {
  if (typeof hex !== 'string' || !HEX.test(hex)) throw Error('Expected opaque #RRGGBB');
  return hex.slice(1).match(/../g).map(v => srgbToLin(parseInt(v, 16) / 255));
}

export const linearLuminance = rgb => 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];

export function luminance(hex) {
  return linearLuminance(hexToLinearRGB(hex));
}

export function linearContrast(a, b) {
  const x = linearLuminance(a), y = linearLuminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

export function contrast(a, b) {
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
