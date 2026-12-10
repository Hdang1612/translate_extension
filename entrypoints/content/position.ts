export interface Point {
  left: number;
  top: number;
}

interface Size {
  width: number;
  height: number;
}

const GAP = 8;

/** Đặt hộp ngay dưới vùng chọn; hết chỗ thì lật lên trên, luôn nằm trong màn hình. */
export function placeNear(
  anchor: { left: number; top: number; bottom: number },
  box: Size,
  viewport: Size,
): Point {
  const clamp = (value: number, max: number) => Math.max(GAP, Math.min(value, max - GAP));
  const below = anchor.bottom + GAP;
  const fitsBelow = below + box.height + GAP <= viewport.height;
  const top = fitsBelow ? below : anchor.top - GAP - box.height;
  return {
    left: clamp(anchor.left, viewport.width - box.width),
    top: clamp(top, viewport.height - box.height),
  };
}
