import { createBrowserRouter } from "react-router-dom";
import { appRoutes } from "./routes";
import { preparePageScroll } from "./scroll";

preparePageScroll(appRoutes);
export const router = createBrowserRouter(appRoutes);
