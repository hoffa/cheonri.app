// Keep story and wardrobe saves independent. The developer sandbox uses its own keys.
export function storage(playground: boolean) {
  const prefix = playground ? "playground." : "";

  return {
    load(key: string) {
      try {
        return localStorage.getItem(prefix + key);
      } catch {
        return null;
      }
    },

    write(key: string, value: string) {
      try {
        localStorage.setItem(prefix + key, value);

        return true;
      } catch {
        return false;
      }
    },
  };
}
