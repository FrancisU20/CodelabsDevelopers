import { CfnOutput, Stack } from "aws-cdk-lib";
import { Certificate, CertificateValidation } from "aws-cdk-lib/aws-certificatemanager";
import { HostedZone } from "aws-cdk-lib/aws-route53";
import type { Construct } from "constructs";
import { createAliasRecords } from "./create-alias-records.ts";
import { createPublisherRole } from "./create-publisher-role.ts";
import { createSiteBucket } from "./create-site-bucket.ts";
import { createSiteDistribution } from "./create-site-distribution.ts";
import type { DeveloperPortalStackProps } from "./developer-portal-stack-props.ts";

export class DeveloperPortalStack extends Stack {
  constructor(scope: Construct, id: string, { config, ...props }: DeveloperPortalStackProps) {
    super(scope, id, { ...props, terminationProtection: true });
    const { domainName, hostedZoneDomainName, publisherSubject: subject } = config;
    const zone = HostedZone.fromLookup(this, "HostedZone", { domainName: hostedZoneDomainName });
    const certificate = new Certificate(this, "Certificate", {
      domainName,
      validation: CertificateValidation.fromDns(zone),
    });
    const bucket = createSiteBucket(this);
    const distribution = createSiteDistribution(this, { domainName, bucket, certificate });
    createAliasRecords(this, { zone, domainName, distribution });
    const publisher = createPublisherRole(this, { bucket, distribution, subject });
    new CfnOutput(this, "SiteBucketName", { value: bucket.bucketName });
    new CfnOutput(this, "DistributionId", { value: distribution.distributionId });
    new CfnOutput(this, "PublisherRoleArn", { value: publisher.roleArn });
  }
}
