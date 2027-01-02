// Audio is fetched only on a user gesture. Keep the playhead when hidden.
export function courtyardMusic(button: HTMLButtonElement) {
  const song = document.createElement("audio");
  song.loop = true;
  song.preload = "none";
  song.volume = 0.66;
  document.body.append(song);
  let enabled = false;

  function toggle(on: boolean) {
    enabled = on;
    button.setAttribute("aria-pressed", String(on));
    if (!enabled || document.hidden) {
      song.pause();

      return;
    }
    if (!song.src) {
      song.src = "./persimmon-thief.mp3";
    }

    void song.play().catch((error: unknown) => {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }

      toggle(false);
    });
  }

  button.onclick = () => {
    toggle(!enabled);
  };

  document.addEventListener("visibilitychange", () => {
    toggle(enabled);
  });
}
