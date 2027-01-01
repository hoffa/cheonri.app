import { catalogKeys } from "./keys.ts";
import { languages, chooseLanguage, type Language } from "./locales/index";
import type { Messages } from "./locales/en";

const key = "cheonri.language";
const fields = catalogKeys(languages.en.ui);

export function languagePicker(selector: HTMLSelectElement) {
  for (const [id, locale] of Object.entries(languages)) {
    const option = new Option(locale.language, id);
    option.lang = id;
    selector.add(option);
  }

  let stored = null;
  try {
    stored = localStorage.getItem(key);
  } catch {
    /* Use browser preferences. */
  }

  let current = chooseLanguage(stored, navigator.languages);
  const bindings: ((messages: Messages) => void)[] = [];

  function bind(update: (messages: Messages) => void) {
    bindings.push(update);
    update(languages[current]);
  }

  function apply(id: Language) {
    current = id;
    selector.value = id;
    document.documentElement.lang = id;
    const messages = languages[id];
    document.title = messages.ui.title;
    for (const update of bindings) {
      update(messages);
    }
  }

  function label(
    node: HTMLElement,
    id: string | undefined,
    attribute: boolean,
  ) {
    const field = fields.find((candidate) => candidate === id);
    if (field === undefined) {
      throw new Error("Unknown UI translation " + String(id));
    }

    bind(({ ui }) => {
      if (attribute) {
        node.setAttribute("aria-label", ui[field]);
      } else {
        node.textContent = ui[field];
      }
    });
  }

  apply(current);
  for (const node of document.querySelectorAll<HTMLElement>("[data-text]")) {
    label(node, node.dataset["text"], false);
  }

  for (const node of document.querySelectorAll<HTMLElement>("[data-label]")) {
    label(node, node.dataset["label"], true);
  }

  selector.onchange = () => {
    apply(chooseLanguage(selector.value, []));
    try {
      localStorage.setItem(key, current);
    } catch {
      /* Keep the in-memory choice. */
    }

    selector.blur();
  };

  return {
    bind,
    get current() {
      return current;
    },

    get messages(): Messages {
      return languages[current];
    },
  };
}
