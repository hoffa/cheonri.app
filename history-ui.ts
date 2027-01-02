import { historyNotes } from "./content/history";
import type { Direction } from "./walk";
import { nearbyLandmark } from "./simulation/inspection";
import { element } from "./element";
import type { HistoricalNote } from "./content/history";
import type { languagePicker } from "./language";

export function historyUI(language: ReturnType<typeof languagePicker>) {
  const panel = element("#history-note", HTMLElement);
  const media = element("#note-media", HTMLElement);
  let last: HistoricalNote | undefined;
  let locale = language.current;

  return (player: Direction) => {
    const landmark = nearbyLandmark(player);
    const note: HistoricalNote | undefined = landmark
      ? historyNotes[landmark.note]
      : undefined;
    const lang = language.current;
    if (note === last && lang === locale) {
      return;
    }

    locale = lang;
    last = note;
    panel.hidden = !note;
    if (!note) {
      return;
    }

    render(note);
  };

  function render(note: HistoricalNote) {
    const lang = language.current;
    const ui = language.messages.ui;
    const heading = [ui.history, note.period[lang]];
    if (note.status === "draft") {
      heading.push(ui.draft);
    }

    element("#note-period", HTMLElement).textContent = heading.join(" · ");
    element("#note-title", HTMLElement).textContent = note.title[lang];
    element("#note-body", HTMLElement).textContent = note.body[lang];
    media.replaceChildren();
    if (note.image) {
      const picture = document.createElement("figure");
      const image = new Image();
      image.alt = note.image.alt[lang];
      image.src = note.image.src;
      const caption = document.createElement("figcaption");
      caption.textContent = note.image.credit[lang];
      picture.append(image, caption);
      media.append(picture);
    }
    if (note.status === "reviewed") {
      const link = document.createElement("a");
      link.href = note.source.url;
      link.textContent = note.source.label[lang];
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      media.append(link);
    }
  }
}
