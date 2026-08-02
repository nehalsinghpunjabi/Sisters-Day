'use client';

/**
 * The permanent top layer: film grain and a vignette.
 * Always present, never animated — it's the lens, not the scene.
 */
export default function Atmosphere() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50">
      <div className="vignette absolute inset-0" />
      <div className="grain absolute inset-0 opacity-[0.035] mix-blend-overlay" />
    </div>
  );
}
