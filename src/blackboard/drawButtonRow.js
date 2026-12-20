import { CHALK, TEXT_FONT, TEXT_SIZE } from "./chalk.js";

export const ROW_HEIGHT = 132;
const GAP = 24;
const LINE_WIDTH = 5;
const CHECKBOX_SIZE = 62;

/**
 * Draws buttons side by side, all equally wide. A button has an `id` and a `label`, and can be
 * `isMain` (filled in), `isSelected` (underlined), `isDisabled` or `isPlain` (no box around it).
 * With `isChecked` it is a checkbox, and without an `id` it is just a word between the buttons.
 */
export function drawButtonRow(pen, buttons, { x, y, width }, markedButtonId) {
  const buttonWidth = (width - GAP * (buttons.length - 1)) / buttons.length;
  const places = buttons.map((button, index) => ({
    id: button.id,
    x: x + index * (buttonWidth + GAP),
    y,
    width: buttonWidth,
    height: ROW_HEIGHT,
  }));

  buttons.forEach((button, index) => {
    const isMarked = button.id !== undefined && button.id === markedButtonId;
    pen.globalAlpha = button.isDisabled ? 0.4 : 1;
    if (button.isChecked === undefined) drawButton(pen, button, places[index], isMarked);
    else drawCheckbox(pen, button, places[index], isMarked);
    pen.globalAlpha = 1;
  });
  return places.filter((_, index) => buttons[index].id && !buttons[index].isDisabled);
}

function drawButton(pen, button, place, isMarked) {
  // Pointing at a button swaps its look, so it is clear what will be pressed.
  const isFilled = Boolean(button.id) && Boolean(button.isMain) !== isMarked;
  const hasBox = button.id && !button.isPlain && button.isSelected === undefined;

  if (isFilled) {
    pen.fillStyle = CHALK.white;
    pen.fillRect(place.x, place.y, place.width, place.height);
  }
  if (hasBox) drawHandDrawnBox(pen, place);
  if (button.isSelected) drawUnderline(pen, place);
  writeInMiddle(pen, button.label, place, isFilled ? "#26332d" : CHALK.white);
}

function drawCheckbox(pen, { label, isChecked, color }, { x, y, height }, isMarked) {
  const box = { x: x + LINE_WIDTH, y: y + (height - CHECKBOX_SIZE) / 2, width: CHECKBOX_SIZE, height: CHECKBOX_SIZE };
  drawHandDrawnBox(pen, box);
  if (isChecked) {
    pen.beginPath();
    pen.moveTo(box.x + 12, box.y + 30);
    pen.lineTo(box.x + 28, box.y + 48);
    pen.lineTo(box.x + 66, box.y - 8);
    pen.lineWidth = LINE_WIDTH * 2;
    pen.stroke();
  }
  pen.textAlign = "left";
  pen.textBaseline = "middle";
  pen.font = `${TEXT_SIZE}px ${TEXT_FONT}`;
  pen.fillStyle = isMarked ? CHALK.yellow : color;
  pen.fillText(label, box.x + CHECKBOX_SIZE + 32, y + height / 2);
}

/** Lines drawn by hand are never perfectly straight and run a little past the corners. */
function drawHandDrawnBox(pen, { x, y, width, height }) {
  const wobble = 5;
  const [left, right, top, bottom] = [x + wobble, x + width - wobble, y + wobble, y + height - wobble];
  pen.strokeStyle = CHALK.white;
  pen.lineWidth = LINE_WIDTH;
  pen.lineCap = "round";
  pen.beginPath();
  pen.moveTo(left - wobble, top + 2);
  pen.lineTo(right + 3, top - 2);
  pen.moveTo(right, top - wobble);
  pen.lineTo(right - 3, bottom + 4);
  pen.moveTo(right + wobble, bottom);
  pen.lineTo(left - 2, bottom + 3);
  pen.moveTo(left, bottom + wobble);
  pen.lineTo(left + 2, top - 3);
  pen.stroke();
}

function drawUnderline(pen, { x, y, width, height }) {
  pen.strokeStyle = CHALK.yellow;
  pen.lineWidth = LINE_WIDTH * 2;
  pen.lineCap = "round";
  pen.beginPath();
  pen.moveTo(x + 20, y + height - 14);
  pen.lineTo(x + width - 20, y + height - 20);
  pen.stroke();
}

function writeInMiddle(pen, text, { x, y, width, height }, color) {
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  pen.font = `${TEXT_SIZE}px ${TEXT_FONT}`;
  pen.fillStyle = color;
  pen.fillText(text, x + width / 2, y + height / 2, width - 16);
}
