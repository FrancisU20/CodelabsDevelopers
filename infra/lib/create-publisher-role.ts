import { Stack } from "aws-cdk-lib";
import type { IDistribution } from "aws-cdk-lib/aws-cloudfront";
import { Effect, PolicyStatement, Role, WebIdentityPrincipal } from "aws-cdk-lib/aws-iam";
import type { IBucket } from "aws-cdk-lib/aws-s3";
import type { Construct } from "constructs";

interface PublisherRoleProps {
  readonly bucket: IBucket;
  readonly distribution: IDistribution;
  readonly subject: string;
}

const GITHUB_ISSUER = "token.actions.githubusercontent.com";
const AWS_AUDIENCE = "sts.amazonaws.com";
const IMMUTABLE_ASSETS = "_next/static/*";

const createGitHubPrincipal = (scope: Construct, subject: string): WebIdentityPrincipal => {
  const { partition, account } = Stack.of(scope);
  return new WebIdentityPrincipal(`arn:${partition}:iam::${account}:oidc-provider/${GITHUB_ISSUER}`, {
    StringEquals: { [`${GITHUB_ISSUER}:aud`]: AWS_AUDIENCE, [`${GITHUB_ISSUER}:sub`]: subject },
  });
};

export const createPublisherRole = (
  scope: Construct,
  { bucket, distribution, subject }: PublisherRoleProps,
): Role => {
  const role = new Role(scope, "PublisherRole", {
    assumedBy: createGitHubPrincipal(scope, subject),
    description: "Publishes the developer portal from GitHub Actions",
  });
  const { partition, account } = Stack.of(scope);
  [
    new PolicyStatement({ actions: ["s3:ListBucket"], resources: [bucket.bucketArn] }),
    new PolicyStatement({ actions: ["s3:PutObject", "s3:DeleteObject"], resources: [bucket.arnForObjects("*")] }),
    new PolicyStatement({
      effect: Effect.DENY,
      actions: ["s3:DeleteObject"],
      resources: [bucket.arnForObjects(IMMUTABLE_ASSETS)],
    }),
    new PolicyStatement({
      actions: ["cloudfront:CreateInvalidation", "cloudfront:GetInvalidation"],
      resources: [`arn:${partition}:cloudfront::${account}:distribution/${distribution.distributionId}`],
    }),
  ].forEach((statement) => role.addToPolicy(statement));
  return role;
};
