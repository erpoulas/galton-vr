/** How far away a camera has to be to fit something that is `width` by `height` metres. */
export function getViewDistance({ width, height }, { fieldOfView, aspect }) {
  const halfViewHeight = Math.tan(((fieldOfView / 2) * Math.PI) / 180);
  const distanceForHeight = height / 2 / halfViewHeight;
  const distanceForWidth = width / 2 / (halfViewHeight * aspect);
  return Math.max(distanceForHeight, distanceForWidth);
}
