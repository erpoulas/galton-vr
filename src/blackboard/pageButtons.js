/** Every button on a page, in reading order. */
export function getButtons(page) {
  const buttonsInBlocks = page.blocks.flatMap((block) => block.buttons ?? []);
  return [...buttonsInBlocks, ...(page.footer ?? []).flat()].filter((button) => button.id);
}
