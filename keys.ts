// Use only with closed, string-keyed definitions owned by the game.
// External data needs validation against a definition before indexing.
export function catalogKeys<T extends object>(definition: T) {
  const keys: Extract<keyof T, string>[] = [];
  for (const key in definition) {
    if (Object.hasOwn(definition, key)) {
      keys.push(key);
    }
  }

  return keys;
}
