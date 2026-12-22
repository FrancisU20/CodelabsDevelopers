import type { PortalConfig } from "./portal-config.ts";

const HOSTED_ZONE = "codelabsecuador.com";
const OWNER = "FrancisU20@97714806";
const REPOSITORY = "CodelabsDevelopers";
const PRODUCTION_REF = "refs/heads/master";
const NUMERIC_ID = /^\d+$/;

export const createPortalConfig = (repositoryId: string): PortalConfig => {
  if (!NUMERIC_ID.test(repositoryId)) throw new Error("Pass the GitHub repository ID with -c repositoryId=<number>");
  return {
    domainName: `developers.${HOSTED_ZONE}`,
    hostedZoneDomainName: HOSTED_ZONE,
    publisherSubject: `repo:${OWNER}/${REPOSITORY}@${repositoryId}:ref:${PRODUCTION_REF}`,
  };
};
