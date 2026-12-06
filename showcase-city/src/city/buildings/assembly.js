export function clamp01(v) {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

export function easeOutCubic(t) {
  const inv = 1 - clamp01(t);
  return 1 - inv * inv * inv;
}

/**
 * Returns eased 0..1 progress for a sub-stage [start, end] within overall progress p (0..1).
 */
export function stageProgress(p, start, end) {
  if (p >= 1) return 1;
  if (p <= start) return 0;
  if (p >= end) return 1;
  return easeOutCubic((p - start) / (end - start));
}

/**
 * Computes Y-rise transform props anchored at `anchorY` so meshes grow cleanly
 * upward from their base without uniform balloon scaling.
 */
export function riseTransform(t, anchorY = 0) {
  const clamped = clamp01(t);
  return {
    visible: clamped > 0.005,
    position: [0, anchorY * (1 - clamped), 0],
    scale: [1, Math.max(0.001, clamped), 1],
  };
}
