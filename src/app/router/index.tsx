import { createBrowserRouter, Navigate, useLocation } from "react-router-dom";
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
import { devRoutes, exampleRoute } from "@/dev/routes";

function HomeRedirect() {
  const { search, hash } = useLocation();
  return <Navigate to={{ pathname: href("forCustomers", "ru"), search, hash }} replace />;
}

export const router = createBrowserRouter([
  {
    Component: RootLayout,
    ErrorBoundary: AppError,
    children: [
      { index: true, Component: HomeRedirect },
      {
        path: ":lang",
        children: [
          {
            index: true,
            element: (
              <ForCustomersPage examplePath={__DEV_TOOLS__ ? exampleRoute.path : undefined} />
            ),
          },
          { path: pages.forProviders, Component: ForProvidersPage },
          { path: pages.privacy, Component: PrivacyPage },
          { path: pages.signin, Component: SignInPage },
          { path: pages.customer, Component: RequestsPage },
          { path: pages.manager, Component: ManagerPage },
          { path: pages.provider, Component: ProviderPage },
          { path: pages.profile, Component: ProviderProfilePage },
          { path: pages.rentals, Component: RentalsPage },
          { path: pages.company, Component: RentalCompanyPage },
          { path: pages.fleet, Component: FleetPage },
          { path: pages.service, Component: ServicePage },
          ...(__DEV_TOOLS__ ? [devRoutes, exampleRoute] : []),
        ],
      },
      { path: officePages.office, Component: OfficePage },
      { path: officePages.officeLogin, Component: OfficeLoginPage },
      { path: officePages.customers, Component: CustomersPage },
      { path: officePages.officeRentals, Component: OfficeRentalsPage },
      { path: "*", Component: NotFoundPage },
    ],
  },
]);
