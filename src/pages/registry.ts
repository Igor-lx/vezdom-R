import type { ComponentType } from "react";
import type { PageId } from "@/shared/config/routes";

// Add a page here once. The router and the development canvas share this registry.
export const pageModules: Partial<Record<PageId, ComponentType>> = {};
