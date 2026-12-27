import { useId } from "react";
import { useStyleMap } from "@/shared/styles";
import { LabeledDivider } from "../LabeledDivider";
import { groupCards } from "./groupCards";
import type { CardGroupsProps, GroupedItem } from "./types";
import styles from "./CardGroups.module.scss";

export function CardGroups<T extends GroupedItem>({
  items,
  rows,
  renderHeading,
  renderCard,
  headingAs: Heading = "h3",
  classNames,
}: CardGroupsProps<T>) {
  const s = useStyleMap(styles, classNames);
  const prefix = useId();
  if (!items.length) return null;

  return (
    <div className={s.root}>
      <div className={s.rows}>
        {groupCards(items, rows).map((row) => (
          <div className={s.row} key={row[0]!.section}>
            {row.map(({ section, cards }) => {
              const heading = prefix + "-" + section;
              return (
                <div className={s.group} key={section}>
                  <Heading id={heading} className={s.heading}>
                    <LabeledDivider className={s.divider}>{renderHeading(section)}</LabeledDivider>
                  </Heading>
                  <ul className={s.list} aria-labelledby={heading} role="list">
                    {cards.map((item) => (
                      <li className={s.item} key={item.id}>
                        {renderCard(item)}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
