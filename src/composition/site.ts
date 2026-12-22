import { contract } from "./contract";

export const SITE_URL = "https://developers.codelabsecuador.com";
export const SITE_NAME = "Codelabs Developers";

export const isReleased = contract.manifest.channel === "production";
