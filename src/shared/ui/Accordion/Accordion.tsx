import { ChevronDown } from "lucide-react";
import { useId, type ReactNode } from "react";
import s from "./Accordion.module.scss";
type Item = { id: string; label: ReactNode; content: ReactNode };
export function Accordion({
  items,
  multiple = false,
}: {
  items: readonly Item[];
  multiple?: boolean;
}) {
  const groupId = useId();
  return (
    <div>
      {items.map((item) => (
        <details key={item.id} name={multiple ? undefined : groupId} className={s.item}>
          <summary>
            {item.label}
            <ChevronDown aria-hidden="true" />
          </summary>
          <div>{item.content}</div>
        </details>
      ))}
    </div>
  );
}
