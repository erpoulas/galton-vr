const WIDTH = 100;
const HEIGHT = 60;
const HEADROOM = 1.6; // room for a pile to be taller than expected

/** A tiny bar chart of the balls, with a dot where the maths expects the top of each bar. */
export function createMiniChart(counts, binChances) {
  const total = counts?.reduce((sum, count) => sum + count, 0);
  const tallestShare = Math.max(...binChances) * HEADROOM;
  const barWidth = WIDTH / binChances.length;
  const getHeight = (share) => Math.min(1, share / tallestShare) * HEIGHT;

  const bars = (counts ?? []).map((count, bin) => {
    const height = getHeight(count / total);
    return `<rect x="${bin * barWidth + 0.5}" y="${HEIGHT - height}" width="${barWidth - 1}" height="${height}" />`;
  });
  const dots = binChances.map(
    (chance, bin) =>
      `<circle cx="${(bin + 0.5) * barWidth}" cy="${HEIGHT - getHeight(chance)}" r="1.8" />`
  );
  return `<svg viewBox="0 -3 ${WIDTH} ${HEIGHT + 3}" aria-hidden="true">
    ${bars.join("")}${dots.join("")}
    <path d="M0 ${HEIGHT}H${WIDTH}" />
  </svg>`;
}
