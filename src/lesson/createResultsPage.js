// What is written on the right side of the blackboard. Students can switch between three pages.
import { createComparePage } from "./createComparePage.js";
import { createMathPage } from "./createMathPage.js";
import { createSpreadPage } from "./createSpreadPage.js";

const PAGES = [
  { id: "compare", label: "Compare", create: createComparePage },
  { id: "math", label: "The math", create: createMathPage },
  { id: "spread", label: "Spread", create: createSpreadPage },
];

export function createResultsPage(state) {
  const tabs = PAGES.map(({ id, label }) => ({
    id,
    label,
    isSelected: id === state.openPage,
    onPress: () => state.actions.openPage(id),
  }));
  const page = PAGES.find(({ id }) => id === state.openPage).create(state);
  return { ...page, blocks: [{ type: "buttons", buttons: tabs }, ...page.blocks] };
}
