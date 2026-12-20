import { sum } from "../binomial.js";
import { CHALK, SMALL_TEXT_SIZE, TEXT_FONT } from "./chalk.js";

const CHART_HEIGHT = 330;
const CAPTION_HEIGHT = 140;
const GAP = 48;
const LINE_WIDTH = 7;
const HEADROOM = 1.6; // room for a pile to be taller than expected

/** Tiny bar charts side by side, with a line where the maths expects the tops of the bars. */
export function drawCharts(pen, { charts }, { x, y, width }) {
  const chartWidth = (width - GAP * (charts.length - 1)) / charts.length;
  charts.forEach((chart, index) => {
    const area = { x: x + index * (chartWidth + GAP), y, width: chartWidth };
    drawChart(pen, chart, area);
    writeCaption(pen, chart.caption, area);
  });
  return CHART_HEIGHT + CAPTION_HEIGHT;
}

function drawChart(pen, { counts, binChances }, { x, y, width }) {
  const bottom = y + CHART_HEIGHT;
  const barWidth = width / binChances.length;
  const tallestShare = Math.max(...binChances) * HEADROOM;
  const getHeight = (share) => Math.min(1, share / tallestShare) * CHART_HEIGHT;

  if (counts) {
    const total = sum(counts);
    pen.fillStyle = CHALK.red;
    counts.forEach((count, bin) => {
      const height = getHeight(count / total);
      pen.fillRect(x + bin * barWidth + 2, bottom - height, barWidth - 4, height);
    });
  }

  pen.strokeStyle = CHALK.blue;
  pen.lineWidth = LINE_WIDTH;
  pen.lineJoin = "round";
  pen.beginPath();
  binChances.forEach((chance, bin) => {
    pen.lineTo(x + (bin + 0.5) * barWidth, bottom - getHeight(chance));
  });
  pen.stroke();
  pen.fillStyle = CHALK.grey;
  pen.fillRect(x, bottom, width, 4);
}

function writeCaption(pen, lines, { x, y, width }) {
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  pen.font = `${SMALL_TEXT_SIZE}px ${TEXT_FONT}`;
  lines.forEach((line, index) => {
    pen.fillStyle = index === 0 ? CHALK.grey : CHALK.yellow;
    pen.fillText(line, x + width / 2, y + CHART_HEIGHT + 45 + index * 62);
  });
}
