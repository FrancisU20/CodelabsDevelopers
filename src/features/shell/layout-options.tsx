import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import { GlobeIcon } from "../brand/globe-icon";
import { Logo } from "../brand/logo";

const CORPORATE_SITE = "https://codelabsecuador.com";

export const layoutOptions: BaseLayoutProps = {
  nav: { title: <Logo />, url: "/" },
  themeSwitch: { mode: "light-dark-system" },
  links: [
    {
      type: "icon",
      icon: <GlobeIcon />,
      text: "Sitio de Codelabs",
      label: "Sitio de Codelabs",
      url: CORPORATE_SITE,
      external: true,
    },
  ],
};
