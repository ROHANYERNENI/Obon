/** Tuning values. Units: pixels and seconds. The river flows up the screen (negative y). */
export const C = {
  W: 240,
  H: 320,
  RIVER: 114,
  NARROW: 68,
  BASE: 20,
  BOAT: 55,
  GRIP: 3,
  STAMINA: 100,
  REGEN: 12,
  SPLASH: 30,
  RELIGHT: 20,
  SIZE: 5,
  GUST: 15,
  GUST_DRAIN: 0.3,
  RAIN: 0.3,
  DARK: 8,
  STRAY: 7,
  MUD: 20,
  SWEEP: 8,
};
/** River centre line and half width at any distance. 114 of 240 px is 1.9 of 4 fingers. */
export const centre = (y) => {
  // straight start, then twists
  const ramp = Math.min(1, Math.max(0, (-y - 150) / 200));
  return C.W / 2 + ramp * (Math.sin(y / 120) * 30 + Math.sin(y / 57) * 7);
};
export const half = (y) => {
  const p = ((-y % 420) + 420) % 420; // one narrow pass every 420 px
  const squeeze = p > 300 ? Math.sin(((p - 300) / 120) * Math.PI) : 0;
  return (C.RIVER - (C.RIVER - C.NARROW) * squeeze) / 2;
};
