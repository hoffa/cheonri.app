export function element<T extends HTMLElement>(
  selector: string,
  kind: { new (): T },
) {
  const found = document.querySelector(selector);
  if (!(found instanceof kind)) {
    throw new Error("Missing village control " + selector);
  }

  return found;
}
