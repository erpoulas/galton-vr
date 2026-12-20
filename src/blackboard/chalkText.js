// Writes text that can change colour halfway and that continues on the next line when it is full.
// Text is either a string, where *stars* make words stand out, or a list of "runs":
// pieces of text that each have one style, such as { text: "k", color: CHALK.blue, isRaised: true }.
import { CHALK, LINE_HEIGHT, TEXT_FONT } from "./chalk.js";

const RAISED_SIZE = 0.66; // times the normal size, for powers such as p²
const RAISED_BY = 0.36;

/** "A *big* word" becomes three runs, with the middle one in yellow. */
export function toRuns(text) {
  if (Array.isArray(text)) return text;
  return text
    .split("*")
    .map((piece, index) => (index % 2 ? { text: piece, color: CHALK.yellow } : { text: piece }))
    .filter((run) => run.text);
}

/** The same text without any styles, for people who use a screen reader. */
export function toPlainText(text) {
  return toRuns(text)
    .map((run) => (run.isRaised ? `^${run.text}` : run.text))
    .join("");
}

/** Writes the text with its top left corner at x, y. Returns how tall it turned out. */
export function writeText(pen, text, { x, y, width, size, color = CHALK.white, font = TEXT_FONT }) {
  const lineHeight = size * LINE_HEIGHT;
  const lines = wrapText(pen, text, { width, size, font });

  pen.textAlign = "left";
  pen.textBaseline = "middle";
  lines.forEach((line, lineIndex) => {
    const middleY = y + (lineIndex + 0.5) * lineHeight;
    for (const piece of line) {
      setFont(pen, piece, size, font);
      pen.fillStyle = piece.color ?? color;
      pen.fillText(piece.text, x + piece.x, middleY - (piece.isRaised ? size * RAISED_BY : 0));
    }
  });
  return lines.length * lineHeight;
}

/** Splits text into lines that fit the width. Each line is a list of pieces with their x. */
export function wrapText(pen, text, { width, size, font = TEXT_FONT }) {
  const lines = [[]];
  let x = 0;
  pen.font = `${size}px ${font}`;
  const spaceWidth = pen.measureText(" ").width;

  for (const word of splitIntoWords(toRuns(text))) {
    const pieces = word.map((piece) => ({ ...piece, width: measure(pen, piece, size, font) }));
    const wordWidth = pieces.reduce((total, piece) => total + piece.width, 0);
    if (x > 0 && x + wordWidth > width) {
      lines.push([]);
      x = 0;
    }
    for (const piece of pieces) {
      lines.at(-1).push({ ...piece, x });
      x += piece.width;
    }
    x += spaceWidth;
  }
  return lines;
}

/** A word can have more than one style: in "*big*." the dot is not yellow. */
function splitIntoWords(runs) {
  const words = [[]];
  for (const run of runs) {
    for (const piece of run.text.split(/(\s+)/)) {
      if (/^\s+$/.test(piece)) words.push([]);
      else if (piece) words.at(-1).push({ ...run, text: piece });
    }
  }
  return words.filter((word) => word.length > 0);
}

function measure(pen, piece, size, font) {
  setFont(pen, piece, size, font);
  return pen.measureText(piece.text).width;
}

function setFont(pen, { isRaised }, size, font) {
  pen.font = `${isRaised ? size * RAISED_SIZE : size}px ${font}`;
}
