import type { ContractBundle } from "../contract/contract-bundle";
import type { AdmissionRequest } from "./admission-request";
import { isApiVersion } from "./api-version";
import { checkActivation } from "./check-activation";
import { checkCompatibility } from "./check-compatibility";
import { checkRollback } from "./check-rollback";
import type { ContractComparator } from "./contract-comparator";
import { CONTRACT_RULES } from "./contract-rules";
import type { Finding } from "./finding";

const inspectContent = async (candidate: ContractBundle): Promise<Finding[]> => {
  const findings = await Promise.all(
    CONTRACT_RULES.map(async ({ id, isBlocking, inspect }) =>
      (await inspect(candidate)).map((detail) => ({ rule: id, detail, isBlocking })),
    ),
  );
  return findings.flat();
};

const checkVersionFormat = ({ manifest }: ContractBundle): Finding[] =>
  isApiVersion(manifest.apiVersion)
    ? []
    : [{ rule: "api-version", detail: `${manifest.apiVersion} is not MAJOR.MINOR.PATCH`, isBlocking: true }];

const checkHistory = async (request: AdmissionRequest, comparator: ContractComparator): Promise<Finding[]> => {
  const { candidate, published, restored } = request;
  const isRollback = candidate.manifest.activationKind === "rollback";
  const order = published === null ? [] : checkActivation(candidate, published);
  if (isRollback) return [...order, ...checkRollback(candidate, restored)];
  if (published === null) return order;
  return [...order, ...(await checkCompatibility(request, published, comparator))];
};

export const admitContract = async (request: AdmissionRequest, comparator: ContractComparator): Promise<Finding[]> => {
  const [content, history] = await Promise.all([inspectContent(request.candidate), checkHistory(request, comparator)]);
  return [...checkVersionFormat(request.candidate), ...content, ...history];
};
