// Draws a page of the blackboard. A page is a list of simple blocks, from top to bottom:
//   { type: "heading", text }
//   { type: "text", text, isSmall, isLive }       isLive: screen readers read it when it changes
//   { type: "buttons", buttons: [button, ...] }   side by side
//   { type: "table", rows: [[text, ...], ...] }
//   { type: "charts", charts: [{ counts, binChances, caption }, ...] }
// `page.footer` is a list of button rows that stay at the bottom of the blackboard.
import { CHALK, HEADING_FONT, HEADING_SIZE, SMALL_TEXT_SIZE, TEXT_SIZE } from "./chalk.js";
import { writeText } from "./chalkText.js";
import { drawButtonRow, ROW_HEIGHT } from "./drawButtonRow.js";
import { drawCharts } from "./drawCharts.js";
import { drawTable } from "./drawTable.js";

const GAP = 30;

const blockDrawers = {
  heading: (pen, { text }, area) =>
    writeText(pen, text, { ...area, size: HEADING_SIZE, font: HEADING_FONT }),
  text: (pen, { text, isSmall, isLive }, area) =>
    writeText(pen, text, {
      ...area,
      size: isSmall ? SMALL_TEXT_SIZE : TEXT_SIZE,
      color: isLive ? CHALK.yellow : isSmall ? CHALK.grey : CHALK.white,
    }),
  table: drawTable,
  charts: drawCharts,
};

/** Returns where every button ended up: [{ id, x, y, width, height }]. */
export function drawPage(pen, page, { markedButtonId }) {
  const { width, height } = pen.canvas;
  const placedButtons = [];
  const drawButtons = (buttons, y) => {
    placedButtons.push(...drawButtonRow(pen, buttons, { x: 0, y, width }, markedButtonId));
  };

  pen.clearRect(0, 0, width, height);
  let y = 0;
  for (const block of page.blocks) {
    if (block.type === "buttons") {
      drawButtons(block.buttons, y);
      y += ROW_HEIGHT + GAP;
    } else {
      y += blockDrawers[block.type](pen, block, { x: 0, y, width }) + GAP;
    }
  }

  const footer = page.footer ?? [];
  footer.forEach((buttons, row) => {
    drawButtons(buttons, height - (footer.length - row) * (ROW_HEIGHT + GAP) + GAP);
  });
  return placedButtons;
}
