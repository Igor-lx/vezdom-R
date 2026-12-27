import type { CardGroup, GroupedItem, SectionRows } from "./types";

export function groupCards<T extends GroupedItem>(items: readonly T[], rows: SectionRows<T> = []) {
  const groups = new Map<T["section"], CardGroup<T>>();
  for (const item of items) {
    const group = groups.get(item.section);
    if (group) group.cards.push(item);
    else groups.set(item.section, { section: item.section, cards: [item] });
  }

  const result: CardGroup<T>[][] = [];
  for (const row of rows) {
    const visible: CardGroup<T>[] = [];
    for (const section of row) {
      const group = groups.get(section);
      if (!group) continue;
      visible.push(group);
      groups.delete(section);
    }
    if (visible.length) result.push(visible);
  }
  // Keep new sections visible even before they get an explicit position.
  for (const group of groups.values()) result.push([group]);
  return result;
}
