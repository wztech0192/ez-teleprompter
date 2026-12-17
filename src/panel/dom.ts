/** Finds an element that is known to exist in index.html. */
export function byId<T extends HTMLElement = HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing element #${id}`);
  return element as T;
}

export const inputById = (id: string) => byId<HTMLInputElement>(id);
