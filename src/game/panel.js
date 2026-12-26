/** Room taken by the reading panel, shared by the camera and the overlay. */
export function panelMetrics(width, height) {
  if (width < 720 && height > width) return { side: 0, bottom: Math.round(height * 0.52) }
  return { side: Math.min(470, Math.round(width * 0.48)), bottom: 0 }
}
