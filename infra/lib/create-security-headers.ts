import { Duration } from "aws-cdk-lib";
import { HeadersFrameOption, HeadersReferrerPolicy, ResponseHeadersPolicy } from "aws-cdk-lib/aws-cloudfront";
import type { Construct } from "constructs";

const TRANSPORT_SECURITY_PERIOD = Duration.days(365);
const DOCUMENT_POLICY = "frame-ancestors 'none'; object-src 'none'; base-uri 'none'";
const PERMISSIONS = "camera=(), microphone=(), geolocation=(), payment=(), usb=()";

export const createSecurityHeaders = (scope: Construct): ResponseHeadersPolicy =>
  new ResponseHeadersPolicy(scope, "SecurityHeaders", {
    comment: "Developer portal security headers",
    securityHeadersBehavior: {
      contentSecurityPolicy: { contentSecurityPolicy: DOCUMENT_POLICY, override: true },
      contentTypeOptions: { override: true },
      frameOptions: { frameOption: HeadersFrameOption.DENY, override: true },
      referrerPolicy: { referrerPolicy: HeadersReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN, override: true },
      strictTransportSecurity: {
        accessControlMaxAge: TRANSPORT_SECURITY_PERIOD,
        includeSubdomains: false,
        override: true,
      },
    },
    customHeadersBehavior: {
      customHeaders: [
        { header: "Permissions-Policy", value: PERMISSIONS, override: true },
        { header: "Cross-Origin-Opener-Policy", value: "same-origin", override: true },
      ],
    },
    removeHeaders: ["Server"],
  });
