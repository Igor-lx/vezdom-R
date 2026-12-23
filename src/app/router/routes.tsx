import type { ComponentType } from "react";
import type { PageProps } from "@/pages/types";
import { sectionHomes } from "@/shared/navigation/sections";
import { ExampleLink } from "../layouts/ExampleLink";
import { Navigate, useLocation, type RouteObject } from "react-router-dom";
import type { Section, SectionHandle } from "@/shared/navigation/types";
import { AppError } from "../AppError";
import { RootLayout } from "../layouts/RootLayout";
import { href, pages, officePages } from "@/shared/config/routes";
import { ForCustomersPage } from "@/pages/ForCustomersPage/ForCustomersPage";
import { ForProvidersPage } from "@/pages/ForProvidersPage/ForProvidersPage";
import { PrivacyPage } from "@/pages/PrivacyPage/PrivacyPage";
import { SignInPage } from "@/pages/SignInPage/SignInPage";
import { RequestsPage } from "@/pages/RequestsPage/RequestsPage";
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
import { devRoutes, createExampleRoute } from "@/dev/routes";

function HomeRedirect() {
  const { search, hash } = useLocation();
  return <Navigate to={{ pathname: href("forCustomers", "ru"), search, hash }} replace />;
}

// Keep each showcase and its optional sample under the same section handle.
function sectionRoutes(
  section: Section,
  Showcase: ComponentType<PageProps>,
  children: RouteObject[],
): RouteObject {
  const example = __DEV_TOOLS__ ? createExampleRoute() : undefined;
  return {
    handle: { section } satisfies SectionHandle,
    children: [
      {
        path: pages[sectionHomes[section]],
        children: [
          {
            index: true,
            element: (
              <>
                <Showcase />
                {example && <ExampleLink to={example.path} />}
              </>
            ),
          },
          ...(example ? [example] : []),
        ],
      },
      ...children,
    ],
  };
}

export const appRoutes: RouteObject[] = [
  {
    Component: RootLayout,
    ErrorBoundary: AppError,
    children: [
      { index: true, Component: HomeRedirect },
      {
        path: ":lang",
        children: [
          sectionRoutes("customers", ForCustomersPage, [
            { path: pages.customer, Component: RequestsPage },
            { path: pages.service, Component: ServicePage },
            { path: pages.rentals, Component: RentalsPage },
            { path: pages.fleet, Component: FleetPage },
          ]),
          sectionRoutes("providers", ForProvidersPage, [
            { path: pages.provider, Component: ProviderPage },
            { path: pages.profile, Component: ProviderProfilePage },
            { path: pages.company, Component: RentalCompanyPage },
          ]),
          { path: pages.privacy, Component: PrivacyPage },
          { path: pages.signin, Component: SignInPage },
          { path: pages.manager, Component: ManagerPage },
          ...(__DEV_TOOLS__ ? [devRoutes] : []),
        ],
      },
      { path: officePages.office, Component: OfficePage },
      { path: officePages.officeLogin, Component: OfficeLoginPage },
      { path: officePages.customers, Component: CustomersPage },
      { path: officePages.officeRentals, Component: OfficeRentalsPage },
      { path: "*", Component: NotFoundPage },
    ],
  },
];
