import type { IDistribution } from "aws-cdk-lib/aws-cloudfront";
import { AaaaRecord, ARecord, type IHostedZone, RecordTarget } from "aws-cdk-lib/aws-route53";
import { CloudFrontTarget } from "aws-cdk-lib/aws-route53-targets";
import type { Construct } from "constructs";

interface AliasRecordsProps {
  readonly zone: IHostedZone;
  readonly domainName: string;
  readonly distribution: IDistribution;
}

export const createAliasRecords = (
  scope: Construct,
  { zone, domainName: recordName, distribution }: AliasRecordsProps,
): void => {
  const target = RecordTarget.fromAlias(new CloudFrontTarget(distribution));
  new ARecord(scope, "AliasIpv4", { zone, recordName, target });
  new AaaaRecord(scope, "AliasIpv6", { zone, recordName, target });
};
