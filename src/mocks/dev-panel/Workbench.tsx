import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";
import { Box, Component, Database, PanelsTopLeft } from "lucide-react";
import type { MountProps } from "@/pages/PageMount";
import { pages, officePages, href, type PageId } from "@/shared/config/routes";
import { services } from "@/shared/config/services";
import { Select } from "@/shared/ui";
import { profiles, responseModes } from "../data/scenarios";
import { Scenarios } from "./Scenarios";
import { useScenario } from "./useScenario";
import { Components } from "./Components";
import { DataPreview } from "./DataPreview";
import s from "./Stand.module.scss";

const tabs = [
  ["canvas", "Холст", PanelsTopLeft],
  ["components", "Компоненты", Component],
  ["data", "Данные", Database],
] as const;
export function Workbench({ title, lang, id, children }: MountProps) {
  const [tab, setTab] = useState<(typeof tabs)[number][0]>("canvas");
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const { scenario } = useScenario();
  const selected =
    location.pathname.replace(/\/$/, "") + (Object.hasOwn(officePages, id) ? "?lang=" + lang : "");
  return (
    <div className={s.stand}>
      <div className={s.toolbar}>
        <nav aria-label="Режим стенда" className={s.tabs}>
          {tabs.map(([key, label, Icon]) => (
            <button type="button" key={key} aria-pressed={tab === key} onClick={() => setTab(key)}>
              <Icon />
              {label}
            </button>
          ))}
        </nav>
        <Scenarios />
      </div>
      <section className={s.frame}>
        <div className={s.route}>
          <Select
            label={<span className={s.srOnly}>Страница</span>}
            value={selected}
            onChange={(e) => {
              void navigate(e.target.value);
              setTab("canvas");
            }}
          >
            {Object.keys({ ...pages, ...officePages })
              .filter((k) => k !== "service" && k !== "fleet")
              .map((k) => (
                <option key={k} value={href(k as PageId, lang)}>
                  {t(k)}
                </option>
              ))}
            <option value={id === "fleet" ? selected : href("fleet", lang, "demo-rent")}>
              {t("fleet")}
            </option>
            <optgroup label={t("services")}>
              {services.map((item) => (
                <option key={item.slug} value={href("service", lang, item.slug)}>
                  {item.name[lang]}
                </option>
              ))}
            </optgroup>
          </Select>
          <code>
            {location.pathname}
            {location.search}
          </code>
        </div>
        {tab === "canvas" ? (
          (children ?? (
            <div className={s.canvas}>
              <div className={s.empty}>
                <Box aria-hidden="true" />
                <h1>{title}</h1>
                <p>Область для монтажа компонентов</p>
              </div>
            </div>
          ))
        ) : tab === "components" ? (
          <Components />
        ) : (
          <DataPreview lang={lang} />
        )}
        <div className={s.status}>
          <span>Mock API</span>
          <span>{profiles[scenario.profile]}</span>
          <span>
            {responseModes[scenario.mode]} · {scenario.delay} мс
          </span>
        </div>
      </section>
    </div>
  );
}
