/** Whether the game is in full screen, or null where the browser does not allow it (iPhone). */
export const fullscreenState = (): boolean | null =>
  document.fullscreenEnabled ? document.fullscreenElement !== null : null;

/** Call it straight from a click or key event: browsers refuse it at any other time. */
export async function toggleFullscreen(): Promise<void> {
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return;
    }
    await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    // Phones only: turns the game sideways. Computers refuse, which changes nothing.
    await (screen.orientation as unknown as { lock(o: string): Promise<void> }).lock('landscape');
  } catch {
    // refused: the game goes on as it is
  }
}
