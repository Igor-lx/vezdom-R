import { useId } from "react";
import { useStyleMap } from "@/shared/styles";
import { LabeledDivider } from "../LabeledDivider";
import type { CardGroupsProps, GroupedItem } from "./types";
import styles from "./CardGroups.module.scss";

export function CardGroups<T extends GroupedItem>({
  items,
  renderHeading,
  renderCard,
  headingAs: Heading = "h3",
  classNames,
}: CardGroupsProps<T>) {
  const s = useStyleMap(styles, classNames);
  const prefix = useId();
  if (!items.length) return null;

  // Both group order and card order follow first appearance in the data.
  const groups = new Map<T["section"], T[]>();
  for (const item of items) {
    const group = groups.get(item.section);
    if (group) group.push(item);
    else groups.set(item.section, [item]);
  }

  return (
    <div className={s.root}>
      {Array.from(groups, ([section, cards]) => {
        const heading = prefix + "-" + section;
        return (
          <div className={s.group} key={section}>
            <Heading id={heading} className={s.heading}>
              <LabeledDivider className={s.divider}>{renderHeading(section)}</LabeledDivider>
            </Heading>
            <ul className={s.list} aria-labelledby={heading} role="list">
              {cards.map((item) => <li className={s.item} key={item.id}>{renderCard(item)}</li>)}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
