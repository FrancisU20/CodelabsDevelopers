import type { StackProps } from "aws-cdk-lib";
import type { PortalConfig } from "./portal-config.ts";

export interface DeveloperPortalStackProps extends StackProps {
  readonly config: PortalConfig;
}
