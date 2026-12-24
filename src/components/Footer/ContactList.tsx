import { Mail, MapPin, Phone } from "lucide-react";
import { countries } from "@/shared/config/countries";
import { words } from "@/shared/i18n/glossary";
import { memo } from "react";
import { useStyleMap } from "@/shared/styles";
import { Button, Link, linkStyles } from "@/shared/ui";
import type { ContactListProps, SocialChannel } from "./types";
import styles from "./Footer.module.scss";

const icons = {
  whatsapp: <path d="M3 20l1-4a8 8 0 1 1 3 3zM8 7c0 5 4 9 8 9l1-2-3-2-1 1-2-2 1-1-2-3z" />,
  telegram: <path d="m2 11 19-8-3 18-6-5-3 3 1-6 7-6-9 6z" />,
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r=".8" />
    </>
  ),
};

export const ContactList = memo(function ContactList({
  country,
  onSocialClick,
  classNames,
}: ContactListProps) {
  const { callingCode, phoneLocal, email, address } = countries[country];
  const phone = callingCode + " " + phoneLocal;
  const s = useStyleMap(styles, classNames);
  function social(channel: SocialChannel) {
    const onClick = onSocialClick?.[channel];
    return (
      <Button
        className={s.social}
        classNames={linkStyles}
        disabled={!onClick}
        onClick={onClick}
        icon={
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            {icons[channel]}
          </svg>
        }
      >
        {words[channel]}
      </Button>
    );
  }
  return (
    <address className={s.contacts}>
      <Link to={"tel:" + phone.replaceAll(" ", "")} className={s.item}>
        <Phone aria-hidden="true" />
        {phone}
      </Link>
      {social("whatsapp")}
      {social("telegram")}
      <Link to={"mailto:" + email} className={s.item}>
        <Mail aria-hidden="true" />
        {email}
      </Link>
      {social("instagram")}
      <span className={s.address}>
        <MapPin aria-hidden="true" />
        {address}
      </span>
    </address>
  );
});
