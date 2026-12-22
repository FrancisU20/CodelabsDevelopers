import { Duration } from "aws-cdk-lib";
import type { ICertificate } from "aws-cdk-lib/aws-certificatemanager";
import {
  AllowedMethods,
  CachePolicy,
  Distribution,
  Function as EdgeFunction,
  FunctionCode,
  FunctionEventType,
  FunctionRuntime,
  HttpVersion,
  PriceClass,
  SecurityPolicyProtocol,
  ViewerProtocolPolicy,
} from "aws-cdk-lib/aws-cloudfront";
import { S3BucketOrigin } from "aws-cdk-lib/aws-cloudfront-origins";
import type { IBucket } from "aws-cdk-lib/aws-s3";
import type { Construct } from "constructs";
import { createSecurityHeaders } from "./create-security-headers.ts";
import { readCleanUrlCode } from "./read-clean-url-code.ts";

interface SiteDistributionProps {
  readonly domainName: string;
  readonly bucket: IBucket;
  readonly certificate: ICertificate;
}

const NOT_FOUND = 404;
const ABSENT_OBJECT_STATUSES = [403, NOT_FOUND];
const NOT_FOUND_CACHE = Duration.minutes(1);

const createCleanUrlFunction = (scope: Construct, domainName: string): EdgeFunction =>
  new EdgeFunction(scope, "CleanUrlFunction", {
    code: FunctionCode.fromInline(readCleanUrlCode(domainName)),
    runtime: FunctionRuntime.JS_2_0,
  });

export const createSiteDistribution = (
  scope: Construct,
  { domainName, bucket, certificate }: SiteDistributionProps,
): Distribution =>
  new Distribution(scope, "Distribution", {
    certificate,
    comment: `${domainName} documentation`,
    domainNames: [domainName],
    defaultBehavior: {
      origin: S3BucketOrigin.withOriginAccessControl(bucket),
      allowedMethods: AllowedMethods.ALLOW_GET_HEAD,
      cachePolicy: CachePolicy.CACHING_OPTIMIZED,
      responseHeadersPolicy: createSecurityHeaders(scope),
      viewerProtocolPolicy: ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
      functionAssociations: [
        { eventType: FunctionEventType.VIEWER_REQUEST, function: createCleanUrlFunction(scope, domainName) },
      ],
    },
    errorResponses: ABSENT_OBJECT_STATUSES.map((httpStatus) => ({
      httpStatus,
      responseHttpStatus: NOT_FOUND,
      responsePagePath: "/404.html",
      ttl: NOT_FOUND_CACHE,
    })),
    httpVersion: HttpVersion.HTTP2_AND_3,
    minimumProtocolVersion: SecurityPolicyProtocol.TLS_V1_2_2021,
    priceClass: PriceClass.PRICE_CLASS_ALL,
  });
