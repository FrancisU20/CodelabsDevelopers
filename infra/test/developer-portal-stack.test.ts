import assert from "node:assert/strict";
import { test } from "node:test";
import { App } from "aws-cdk-lib";
import { Match, Template } from "aws-cdk-lib/assertions";
import { createPortalConfig } from "../lib/create-portal-config.ts";
import { DeveloperPortalStack } from "../lib/developer-portal-stack.ts";

const REPOSITORY_ID = "123";
const DOMAIN = "developers.codelabsecuador.com";
const GITHUB_ISSUER = "token.actions.githubusercontent.com";

const template = Template.fromStack(
  new DeveloperPortalStack(new App(), "TestStack", {
    config: createPortalConfig(REPOSITORY_ID),
    env: { account: "111111111111", region: "us-east-1" },
  }),
);

const countResources = () =>
  Object.values(template.toJSON().Resources as Record<string, { Type: string }>).reduce<Record<string, number>>(
    (counts, { Type: type }) => ({ ...counts, [type]: (counts[type] ?? 0) + 1 }),
    {},
  );

test("stack_Synthesized_CreatesOnlyTheReviewedResources", () => {
  assert.deepEqual(countResources(), {
    "AWS::CertificateManager::Certificate": 1,
    "AWS::CloudFront::Distribution": 1,
    "AWS::CloudFront::Function": 1,
    "AWS::CloudFront::OriginAccessControl": 1,
    "AWS::CloudFront::ResponseHeadersPolicy": 1,
    "AWS::IAM::Policy": 1,
    "AWS::IAM::Role": 1,
    "AWS::Route53::RecordSet": 2,
    "AWS::S3::Bucket": 1,
    "AWS::S3::BucketPolicy": 1,
  });
});

test("dns_Synthesized_TouchesOnlyThePortalName", () => {
  const records = Object.values(template.findResources("AWS::Route53::RecordSet")).map(({ Properties: record }) => [
    record.Name,
    record.Type,
  ]);

  assert.deepEqual(records.sort(), [
    [`${DOMAIN}.`, "A"],
    [`${DOMAIN}.`, "AAAA"],
  ]);
});

test("bucket_Synthesized_IsPrivateVersionedAndRetained", () => {
  template.hasResource("AWS::S3::Bucket", {
    DeletionPolicy: "Retain",
    Properties: {
      PublicAccessBlockConfiguration: {
        BlockPublicAcls: true,
        BlockPublicPolicy: true,
        IgnorePublicAcls: true,
        RestrictPublicBuckets: true,
      },
      VersioningConfiguration: { Status: "Enabled" },
    },
  });
});

test("publisher_Synthesized_TrustsOnlyTheProductionBranch", () => {
  template.hasResourceProperties("AWS::IAM::Role", {
    AssumeRolePolicyDocument: {
      Statement: [
        {
          Action: "sts:AssumeRoleWithWebIdentity",
          Condition: {
            StringEquals: {
              [`${GITHUB_ISSUER}:aud`]: "sts.amazonaws.com",
              [`${GITHUB_ISSUER}:sub`]: `repo:FrancisU20@97714806/CodelabsDevelopers@${REPOSITORY_ID}:ref:refs/heads/master`,
            },
          },
        },
      ],
    },
  });
});

test("publisher_Synthesized_CannotDeleteHashedAssetsNorUseOtherActions", () => {
  template.hasResourceProperties("AWS::IAM::Policy", {
    PolicyDocument: {
      Statement: [
        { Effect: "Allow", Action: "s3:ListBucket", Resource: Match.anyValue() },
        { Effect: "Allow", Action: ["s3:PutObject", "s3:DeleteObject"], Resource: Match.anyValue() },
        {
          Effect: "Deny",
          Action: "s3:DeleteObject",
          Resource: { "Fn::Join": ["", [Match.anyValue(), "/_next/static/*"]] },
        },
        {
          Effect: "Allow",
          Action: ["cloudfront:CreateInvalidation", "cloudfront:GetInvalidation"],
          Resource: Match.anyValue(),
        },
      ],
    },
  });
});

test("config_MissingRepositoryId_IsRejected", () => {
  assert.throws(() => createPortalConfig("undefined"), /repositoryId/);
});
