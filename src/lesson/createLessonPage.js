// What is written on the left side of the blackboard: a welcome, or a step of the tour.

const DROP_BUTTONS = [
  { label: "Drop 1", ballCount: 1 },
  { label: "Drop 10", ballCount: 10 },
  { label: "Drop all", ballCount: Infinity, isMain: true },
];

export function createLessonPage({ experiment, selectedBin, tour, actions }) {
  return tour.step
    ? createTourPage(tour, { experiment, selectedBin }, actions)
    : createWelcomePage(experiment, tour, actions);
}

export function describeProgress({ landedCount, settings: { ballCount } }) {
  return landedCount === ballCount
    ? `All ${ballCount} balls landed`
    : `${landedCount} of ${ballCount} balls landed`;
}

function createWelcomePage(experiment, tour, { dropBalls }) {
  const isFunnelEmpty = experiment.availableCount === 0;
  return {
    blocks: [
      { type: "heading", text: "Galton Board" },
      {
        type: "text",
        text: `At every peg, a ball goes left or right by chance. So why do the piles keep making
          the same shape?`,
      },
      {
        type: "buttons",
        buttons: [{ id: "start-tour", label: "Show me how it works", onPress: () => tour.start() }],
      },
      {
        type: "text",
        isSmall: true,
        text: `Pull the red lever to pour balls. Slide the beads on the abacus to change the board.
          Use the eraser to start over.`,
      },
      {
        type: "text",
        isSmall: true,
        text: "Drag to look around, and scroll or pinch to move closer.",
      },
    ],
    footer: [
      [{ label: describeProgress(experiment) }],
      DROP_BUTTONS.map(({ label, ballCount, isMain }) => ({
        id: label,
        label,
        isMain,
        isDisabled: isFunnelEmpty,
        onPress: () => dropBalls(ballCount),
      })),
    ],
  };
}

function createTourPage(tour, state, { runTourAction }) {
  const { title, paragraphs, table, getResult, action } = tour.step;
  const blocks = [
    { type: "heading", text: title },
    ...paragraphs.map((text) => ({ type: "text", text })),
  ];
  if (table) blocks.push({ type: "table", rows: table });
  const result = getResult?.(state);
  if (result) blocks.push({ type: "text", text: result, isLive: true });

  const navigation = [
    { id: "back", label: "Back", isDisabled: tour.isFirstStep, onPress: () => tour.goBack() },
    { label: tour.progress },
    { id: "next", label: tour.isLastStep ? "Finish" : "Next", onPress: () => tour.goForward() },
    { id: "leave", label: "Leave", name: "Leave the tour", isPlain: true, onPress: () => tour.leave() },
  ];
  const actionRow = action && [
    { id: "action", label: action.getLabel(state), isMain: true, onPress: runTourAction },
  ];
  return { blocks, footer: actionRow ? [actionRow, navigation] : [navigation] };
}
