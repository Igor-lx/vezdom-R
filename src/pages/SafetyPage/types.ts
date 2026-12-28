import type { InformationStyles } from "@/components/InformationLayout/types";
import type { SupportContactProps } from "@/components/SupportContact/types";

export type SafetyPageProps = InformationStyles & Pick<SupportContactProps, "classNames">;
