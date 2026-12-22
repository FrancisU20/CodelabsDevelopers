import { expect, it } from "vitest";
import { applyPolicy } from "../../scripts/content-security-policy";

it("applyPolicy_InlineScript_AllowsOnlyItsHashAndSameOriginConnections", () => {
  const html = '<head><meta charSet="utf-8"/><script>alert(1)</script><script src="/app.js"></script></head>';

  const page = applyPolicy(html);

  expect(page).toContain("script-src 'self' 'sha256-bhHHL3z2vDgxUt0W3dWQOrprscmda2Y5pLsLg4GF+pI='");
  expect(page).toContain("connect-src 'self'");
  expect(page).not.toMatch(/script-src[^;]*unsafe/);
});
