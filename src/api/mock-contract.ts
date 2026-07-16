export function mockUuid(seed: string): string {
  let hash = 2166136261;
  let hex = "";
  for (let block = 0; block < 4; block += 1) {
    for (const character of `${seed}:${block}`) {
      hash ^= character.charCodeAt(0);
      hash = Math.imul(hash, 16777619);
    }
    hex += (hash >>> 0).toString(16).padStart(8, "0");
  }
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}
