import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { initI18n } from "@/shared/i18n";
import { AboutService } from "@/components/AboutService/AboutService";
import { HowItWorks } from "@/components/HowItWorks/HowItWorks";
import { ServiceHero } from "../ServiceHero";

it("allows independent sections in another order without a router or page heading", async () => {
  await initI18n("ru");
  const view = render(
    <>
      <AboutService id="info" />
      <ServiceHero classNames={{ title: "custom-title" }} />
      <HowItWorks id="process" />
    </>,
  );
  expect(view.getAllByRole("heading", { level: 2 }).map((el) => el.textContent)).toEqual([
    "VEZDOM — сервис подбора",
    "Найдём специалиста",
    "Как это работает",
  ]);
  expect(
    view.getByRole("heading", { name: "Найдём специалиста" }).classList.contains("custom-title"),
  ).toBe(true);
  expect(view.getByRole("list").closest("section")?.id).toBe("process");
  expect(view.getAllByRole("listitem")).toHaveLength(3);
  const details = view.container.querySelectorAll("#info h3");
  expect(Array.from(details, (el) => el.textContent)).toEqual([
    "Кому вы платите",
    "Стоимость наших услуг",
    "Где доступен сервис",
  ]);
  expect(details[1]?.nextElementSibling?.textContent).toContain("Для заказчика подбор бесплатный.");
  expect(view.getByRole("img").closest("section")?.textContent).not.toContain("подбор бесплатный");
  expect(view.queryByRole("button")).toBeNull();
  view.unmount();
});
