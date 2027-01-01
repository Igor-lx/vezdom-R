import type { ComponentType } from "react";
import type { PageProps } from "@/pages/types";
import { sectionHomes, sectionPages } from "@/shared/navigation/sections";
import { Navigate, useLocation, type RouteObject } from "react-router-dom";
import type { Section, SectionHandle } from "@/shared/navigation/types";
import { AppError } from "../AppError";
import { RootLayout } from "../layouts/RootLayout";
import { defaultLocale } from "@/shared/config/locale";
import { href, LOCALE_PATH, pages, type PageId } from "@/shared/config/routes";
import { ForCustomersPage } from "@/pages/ForCustomersPage/ForCustomersPage";
import { ForProvidersPage } from "@/pages/ForProvidersPage/ForProvidersPage";
import { PrivacyPage } from "@/pages/PrivacyPage/PrivacyPage";
import { TermsPage } from "@/pages/TermsPage/TermsPage";
import { SafetyPage } from "@/pages/SafetyPage/SafetyPage";
import { SupportPage } from "@/pages/SupportPage/SupportPage";
import { AboutCompanyPage } from "@/pages/AboutCompanyPage/AboutCompanyPage";
import { SignInPage } from "@/pages/SignInPage/SignInPage";
import { AccountPage } from "@/pages/AccountPage/AccountPage";
import { AccountRequestPage } from "@/pages/AccountRequestPage/AccountRequestPage";
import { ManagerPage } from "@/pages/ManagerPage/ManagerPage";
import { ProviderPage } from "@/pages/ProviderPage/ProviderPage";
import { ProviderProfilePage } from "@/pages/ProviderProfilePage/ProviderProfilePage";
import { RentalsPage } from "@/pages/RentalsPage/RentalsPage";
import { RentalCompanyPage } from "@/pages/RentalCompanyPage/RentalCompanyPage";
import { FleetPage } from "@/pages/FleetPage/FleetPage";
import { ServicePage } from "@/pages/ServicePage/ServicePage";
import { OfficePage } from "@/pages/OfficePage/OfficePage";
import { OfficeLoginPage } from "@/pages/OfficeLoginPage/OfficeLoginPage";
import { CustomersPage } from "@/pages/CustomersPage/CustomersPage";
import { OfficeRentalsPage } from "@/pages/OfficeRentalsPage/OfficeRentalsPage";
import { NotFoundPage } from "@/pages/NotFoundPage/NotFoundPage";
import { createDevRoute, createExampleRoute } from "@/dev/routes";

function HomeRedirect() {
  const { search, hash } = useLocation();
  const home = { pathname: href("forCustomers", defaultLocale), search, hash };
  return <Navigate to={home} replace />;
}

function pageRoute(id: PageId, Component: ComponentType<PageProps>): RouteObject {
  return { id, path: pages[id], Component };
}

// The section handle also applies to shared pages mounted in each branch.
function sectionRoutes(
  section: Section,
  Showcase: ComponentType<PageProps>,
  children: RouteObject[],
): RouteObject {
  const shared = sectionPages[section];
  return {
    handle: { section } satisfies SectionHandle,
    children: [
      {
        path: pages[sectionHomes[section]],
        children: [
          { id: sectionHomes[section], index: true, Component: Showcase },
          ...(__DEV_TOOLS__ ? [createExampleRoute()] : []),
        ],
      },
      pageRoute(shared.aboutCompany, AboutCompanyPage),
      pageRoute(shared.termsOfUse, TermsPage),
      pageRoute(shared.privacy, PrivacyPage),
      pageRoute(shared.safety, SafetyPage),
      pageRoute(shared.support, SupportPage),
      ...children,
    ],
  };
}

export const appRoutes: RouteObject[] = [
  { path: "/", Component: HomeRedirect },
  { path: "/index.html", Component: HomeRedirect },
  {
    Component: RootLayout,
    ErrorBoundary: AppError,
    children: [
      {
        path: LOCALE_PATH,
        children: [
          sectionRoutes("customers", ForCustomersPage, [
            pageRoute("account", AccountPage),
            pageRoute("accountRequest", AccountRequestPage),
            pageRoute("service", ServicePage),
            pageRoute("rentals", RentalsPage),
            pageRoute("fleet", FleetPage),
          ]),
          sectionRoutes("providers", ForProvidersPage, [
            pageRoute("provider", ProviderPage),
            pageRoute("profile", ProviderProfilePage),
            pageRoute("company", RentalCompanyPage),
          ]),
          pageRoute("signin", SignInPage),
          pageRoute("manager", ManagerPage),
          pageRoute("office", OfficePage),
          pageRoute("officeLogin", OfficeLoginPage),
          pageRoute("customers", CustomersPage),
          pageRoute("officeRentals", OfficeRentalsPage),
          ...(__DEV_TOOLS__ ? [createDevRoute()] : []),
          { path: "*", Component: NotFoundPage },
        ],
      },
      { path: "*", Component: NotFoundPage },
    ],
  },
];
