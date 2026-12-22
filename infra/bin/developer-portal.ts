import { App } from "aws-cdk-lib";
import { createPortalConfig } from "../lib/create-portal-config.ts";
import { DeveloperPortalStack } from "../lib/developer-portal-stack.ts";

const app = new App();

new DeveloperPortalStack(app, "CodelabsDevelopersProdStack", {
  config: createPortalConfig(String(app.node.tryGetContext("repositoryId"))),
  env: { account: process.env.CDK_DEFAULT_ACCOUNT, region: "us-east-1" },
});
