import { expect, it } from "vitest";
import { runPublicationScript } from "../support/run-publication-script";

const PIN = { "publication/pinned-release": "portal-12-345-1" };
const LIVE_ANSWER = 'touch live-release.json\nprintf %s "$LIVE_STATUS"';
const SITE = {
  "site/sitemap.xml": "<loc>https://portal.example.com/</loc>\n<loc>https://portal.example.com/invoicing/guia</loc>\n",
  "site/index.html": "home",
  "site/invoicing/guia.html": "guide",
  "site/invoicing/openapi.json": "contract",
  "site/invoicing/postman.json": "collection",
};
const SERVE_SITE = `
path="\${!#}"
path="\${path#"$SITE_URL"}"
case "$path" in
  /invoicing/) printf 301 ;;
  /missing-page) printf 404 ;;
  /) cat site/index.html ;;
  *.json) cat "site$path" ;;
  *) printf %s "$GUIDE" ;;
esac`;

it.each([
  ["FirstPublication", { live: "403", recorded: "0", files: {}, status: 0, isKept: false }],
  ["MissingBeforeFirstPublication", { live: "404", recorded: "0", files: {}, status: 0, isKept: false }],
  ["LostAfterPublication", { live: "403", recorded: "2", files: {}, status: 1, isKept: false }],
  ["LostWithPinnedRelease", { live: "404", recorded: "2", files: PIN, status: 0, isKept: false }],
  ["Published", { live: "200", recorded: "2", files: {}, status: 0, isKept: true }],
  ["Unavailable", { live: "503", recorded: "0", files: {}, status: 1, isKept: true }],
])("readLiveRelease_%s_DecidesWhetherToContinue", (_name, { live, recorded, files, status, isKept }) => {
  const run = runPublicationScript({
    script: "read-live-release.sh",
    commands: { curl: LIVE_ANSWER, gh: `echo ${recorded}` },
    files,
    env: { LIVE_STATUS: live },
  });

  expect([run.status, run.hasLiveRelease]).toEqual([status, isKept]);
});

it.each([
  ["PinnedRelease", PIN, "tag=portal-12-345-1\naction=restore\n", 0],
  ["InvalidRelease", { "publication/pinned-release": "latest" }, "", 1],
  ["NoPin", {}, "", 0],
])("resolvePin_%s_DecidesTheRestore", (_name, files, output, status) => {
  const run = runPublicationScript({ script: "resolve-pin.sh", commands: {}, files: { ...files, "live-release.json": "{}" } });

  expect([run.stdout, run.status]).toEqual([output, status]);
});

it.each([
  ["SameContent", "guide", true],
  ["StalePageOfEqualSize", "older", false],
])("verifyLiveSite_%s_ComparesEveryPage", (_name, guide, isAccepted) => {
  const run = runPublicationScript({
    script: "verify-live-site.sh",
    commands: { curl: SERVE_SITE },
    files: SITE,
    env: { GUIDE: guide },
    parameters: ["site"],
  });

  expect(run.status === 0).toBe(isAccepted);
});

it("openIssue_ReportFromAnotherAuthor_DoesNotSilenceTheAlert", () => {
  const { stdout } = runPublicationScript({
    script: "open-issue.sh",
    commands: { gh: '[[ "$2" == create || "$*" == *"--app github-actions"* ]] || echo Detenida\n[[ "$2" != create ]] || echo created' },
    parameters: ["Detenida", "Detalle"],
  });

  expect(stdout).toBe("created\n");
});
