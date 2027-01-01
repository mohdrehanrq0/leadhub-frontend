export type Box = { left: number; top: number; right: number; bottom: number };
type Side = 'top' | 'bottom' | 'left' | 'right' | 'center';
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

export function placeTour(view: Box, anchor: Box | null, naturalHeight: number, modal = false) {
  const margin = 14,
    gap = 20;
  const l = view.left + margin,
    r = view.right - margin,
    t = view.top + margin,
    b = view.bottom - margin;
  const narrow = r - l < 600;
  const width = Math.min(modal ? 470 : 384, r - l);
  const available = b - t;
  let maxHeight = available;
  let side: Side = 'center';
  let x = (l + r - width) / 2;
  let y = (t + b - Math.min(available, naturalHeight)) / 2;
  let arrow = 0;
  if (anchor) {
    const cx = (anchor.left + anchor.right) / 2,
      cy = (anchor.top + anchor.bottom) / 2;
    const right = r - anchor.right - gap,
      left = anchor.left - l - gap;
    const below = b - anchor.bottom - gap,
      above = anchor.top - t - gap;
    // Prefer a lateral placement that remains stable when the example expands.
    if (!narrow && Math.max(left, right) >= width) {
      side = left > right ? 'left' : 'right';
      x = side === 'left' ? anchor.left - gap - width : anchor.right + gap;
      const height = Math.min(available, naturalHeight);
      y = clamp(cy - height / 2, t, b - height);
      arrow = clamp(cy - y, 20, height - 20);
    } else {
      side = below >= above ? 'bottom' : 'top';
      maxHeight = Math.min(available, Math.max(64, below, above));
      const height = Math.min(naturalHeight, maxHeight);
      x = clamp(cx - width / 2, l, r - width);
      y = clamp(side === 'bottom' ? anchor.bottom + gap : anchor.top - gap - height, t, b - height);
      arrow = clamp(cx - x, 22, width - 22);
    }
  }
  return { x: Math.round(x), y: Math.round(y), width, maxHeight: Math.floor(maxHeight), side, arrow };
}
