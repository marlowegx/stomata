// A tiny seeded random source (mulberry32) so a seed always grows the same leaf,
// the same dew, the same aphids. Nothing in the game uses Math.random.

export function makeRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function range(next, low, high) {
  return low + next() * (high - low);
}
