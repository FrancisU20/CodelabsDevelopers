import { Duration, RemovalPolicy } from "aws-cdk-lib";
import { BlockPublicAccess, Bucket, BucketEncryption, ObjectOwnership } from "aws-cdk-lib/aws-s3";
import type { Construct } from "constructs";

const PREVIOUS_VERSION_RETENTION = Duration.days(30);
const INCOMPLETE_UPLOAD_RETENTION = Duration.days(7);

export const createSiteBucket = (scope: Construct): Bucket =>
  new Bucket(scope, "SiteBucket", {
    blockPublicAccess: BlockPublicAccess.BLOCK_ALL,
    encryption: BucketEncryption.S3_MANAGED,
    enforceSSL: true,
    minimumTLSVersion: 1.2,
    objectOwnership: ObjectOwnership.BUCKET_OWNER_ENFORCED,
    removalPolicy: RemovalPolicy.RETAIN,
    versioned: true,
    lifecycleRules: [
      {
        abortIncompleteMultipartUploadAfter: INCOMPLETE_UPLOAD_RETENTION,
        expiredObjectDeleteMarker: true,
        noncurrentVersionExpiration: PREVIOUS_VERSION_RETENTION,
      },
    ],
  });
