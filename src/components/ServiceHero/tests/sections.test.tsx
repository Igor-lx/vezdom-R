import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { initI18n } from "@/shared/i18n";
import { glossary } from "@/shared/i18n/glossary";
import { AboutService } from "@/components/AboutService/AboutService";
import { HowItWorks } from "@/components/HowItWorks/HowItWorks";
import { RequestSection } from "@/components/RequestSection/RequestSection";
import { ServiceHero } from "../ServiceHero";

it("allows independent sections in another order without a router or page heading", async () => {
  await initI18n("ru");
  const title = glossary.terms["hero.title"].ru;
  const view = render(
    <>
      <AboutService id="info" />
      <ServiceHero classNames={{ title: "custom-title" }} />
      <HowItWorks id="process" />
    </>,
  );
  expect(view.getAllByRole("heading", { level: 2 }).map((el) => el.textContent)).toEqual([
    "VEZDOM — сервис подбора",
    title,
    "Как это работает",
  ]);
  expect(view.getByRole("heading", { name: title }).classList.contains("custom-title")).toBe(true);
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

it("keeps the request heading and accepts form content without imposing controls", async () => {
  await initI18n("ru");
  const view = render(<RequestSection />);
  const section = view.getByRole("region", { name: "Оформить заявку" });
  expect(view.getByText("Форма заявки")).toBeTruthy();
  expect(section.querySelector("form, input, button")).toBeNull();
  view.rerender(
    <RequestSection>
      <form aria-label="Заявка" />
    </RequestSection>,
  );
  expect(section.contains(view.getByRole("form"))).toBe(true);
  expect(view.queryByText("Форма заявки")).toBeNull();
  view.unmount();
});
