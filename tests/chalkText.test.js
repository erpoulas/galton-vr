import assert from "node:assert/strict";
import { test } from "node:test";
import { toPlainText, toRuns, wrapText } from "../src/blackboard/chalkText.js";

/** A stand-in for the browser's pen, in which every letter is 10 wide. */
const pen = { font: "", measureText: (text) => ({ width: text.length * 10 }) };
const getLines = (text, width) =>
  wrapText(pen, text, { width, size: 10 }).map((line) => line.map((piece) => piece.text).join(" "));

test("text continues on the next line when a line is full", () => {
  assert.deepEqual(getLines("one two three", 80), ["one two", "three"]);
});

test("a word that is wider than the line still gets written", () => {
  assert.deepEqual(getLines("extraordinary", 50), ["extraordinary"]);
});

test("stars make words stand out, and are not written themselves", () => {
  const runs = toRuns("a *big* word");
  assert.deepEqual(runs.map((run) => run.text), ["a ", "big", " word"]);
  assert.ok(runs[1].color);
  assert.equal(runs[0].color, undefined);
});

test("a dot stays attached to a highlighted word", () => {
  const [line] = wrapText(pen, "*big*. Yes", { width: 500, size: 10 });
  assert.deepEqual(line.map(({ text, x }) => [text, x]), [["big", 0], [".", 30], ["Yes", 50]]);
});

test("screen readers get the text without stars, and with powers marked", () => {
  assert.equal(toPlainText("a *big* word"), "a big word");
  assert.equal(toPlainText([{ text: "p" }, { text: "2", isRaised: true }]), "p^2");
});
