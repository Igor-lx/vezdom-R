import type { StyleProps } from "@/shared/styles";
import type { ButtonProps } from "@/shared/ui";

export type SocialChannel = "whatsapp" | "telegram" | "instagram";
export type ContactListProps = StyleProps<"contacts" | "item" | "social" | "address"> & {
  showSocial?: boolean;
  onSocialClick?: Partial<Record<SocialChannel, ButtonProps["onClick"]>>;
};
