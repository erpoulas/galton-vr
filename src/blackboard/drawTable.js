import { CHALK, SMALL_TEXT_SIZE, TEXT_FONT } from "./chalk.js";

const ROW_HEIGHT = 92;

/** Columns are equally wide, except the first one, which holds the names of the rows. */
export function drawTable(pen, { rows, nameShare = 0.3 }, { x, y, width }) {
  const nameWidth = width * nameShare;
  const columnWidth = (width - nameWidth) / (rows[0].length - 1);

  pen.font = `${SMALL_TEXT_SIZE}px ${TEXT_FONT}`;
  pen.fillStyle = CHALK.white;
  pen.strokeStyle = CHALK.grey;
  pen.lineWidth = 3;
  pen.textBaseline = "middle";
  pen.beginPath();
  rows.forEach((cells, row) => {
    const middleY = y + (row + 0.5) * ROW_HEIGHT;
    cells.forEach((cell, column) => {
      pen.textAlign = column === 0 ? "left" : "center";
      const cellX = column === 0 ? x : x + nameWidth + (column - 0.5) * columnWidth;
      pen.fillText(cell, cellX, middleY);
    });
    pen.moveTo(x, y + (row + 1) * ROW_HEIGHT);
    pen.lineTo(x + width, y + (row + 1) * ROW_HEIGHT + 2);
  });
  pen.stroke();
  return rows.length * ROW_HEIGHT;
}
