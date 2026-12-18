// Front faces 0°, the side 90°/270°, the back 180°.
export function viewForAngle(angle) {
  const a = ((Number(angle) % 360) + 360) % 360;
  if (a > 60 && a < 120) return "side";
  if (a >= 120 && a <= 240) return "back";
  if (a > 240 && a < 300) return "side";
  return "front";
}
