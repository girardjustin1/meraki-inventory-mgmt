#!/usr/bin/env node
// Takes the pictures the first-day tutorials use: the app's own screens at phone width, with the
// thing to tap ringed. Needs Storybook running on port 6017 (npm run storybook).
//
//   node tools/dev/first-day-shots.mjs            every picture
//   node tools/dev/first-day-shots.mjs check-     only the ones whose name starts with "check-"
//
// Output: packages/ui/public/first-day/<name>.jpg, 780 x 800 (a 390 x 400 view at twice the density).
// The recipes below name a story, the taps to get it into the right state, and the thing to ring.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const out = join(root, "packages", "ui", "public", "first-day");
const tmp = mkdtempSync(join(tmpdir(), "first-day-"));
mkdirSync(out, { recursive: true });

const base = "http://localhost:6017/iframe.html?viewMode=story&id=";
const JOBS = "reviews-dec-24-·-four-jobs-on-a-phone-";
const COUNT = "reviews-dec-23-·-count-by-room-";
const DOOR = "reviews-dec-24-·-sign-in-and-first-day-";
const AFTER = "reviews-dec-24-·-after-the-demo-";

// Helpers that run in the page. T finds the first visible element matching a selector whose text holds a phrase.
const HELPERS = `
const T = (sel, text) => [...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length).find((e) => !text || e.textContent.replace(/\\s+/g, " ").trim().includes(text));
const tap = (el) => { if (!el) return "nothing to tap"; el.click(); return "tapped"; };
const ring = (el, block = "center", inset = false) => {
    if (!el) return "MISSING";
    el.style.scrollMargin = "20px";
    el.scrollIntoView({ block });
    // The margin above can nudge a clipped ancestor sideways: put every one back.
    for (let a = el.parentElement; a; a = a.parentElement) a.scrollLeft = 0;
    el.style.outline = "4px solid var(--color-utility-pink-500)";
    el.style.outlineOffset = inset ? "-4px" : "3px";
    if (getComputedStyle(el).borderRadius === "0px") el.style.borderRadius = "12px";
    return "ringed";
};
`;

/** story: the story's id. taps: expressions run first, one at a time. ring: an expression for the thing to ring. block: where it sits in the picture. inset: draw the ring inside a thing that runs edge to edge. */
const RECIPES = {
    "check-scan": { story: `${JOBS}the-phone-job-by-job--phone-check-only`, ring: `T("[role=dialog] div", "Camera preview")`, block: "start", inset: true },
    "check-levels": {
        story: `${JOBS}the-phone-job-by-job--phone-check-only`,
        taps: [`tap(T("[role=dialog] button", "CnC Acetone"))`],
        ring: `T("[role=dialog] button", "Low")?.parentElement`,
    },
    "check-rooms": { story: `${JOBS}the-phone-job-by-job--phone-check-list`, ring: `T("button, a", "Supply closet")`, block: "center" },
    "check-find": { story: `${JOBS}the-phone-job-by-job--phone-check-list`, ring: `document.querySelector("input")?.closest("label, div")`, block: "center" },
    "check-flagged": { story: `${COUNT}checker-·-flag-what-is-low--phone-flagged`, ring: `document.querySelector('[aria-label^="Take the flag off"]')`, block: "center" },

    "restock-source": { story: `${JOBS}restock-·-scan-and-confirm--phone-list`, ring: `document.querySelector('[role=group][aria-label="Filling from"]')`, block: "center" },
    "restock-list": { story: `${JOBS}restock-·-scan-and-confirm--phone-list`, ring: `T("li", "Purell")`, block: "center", inset: true },
    "restock-scan": { story: `${JOBS}restock-·-scan-and-confirm--phone-scan`, ring: `T("[role=dialog] div", "Camera preview")`, block: "start", inset: true },
    "restock-confirm": { story: `${JOBS}restock-·-scan-and-confirm--phone-scanned`, ring: `T("[role=dialog] button", "Filled")?.parentElement` },
    "restock-undo": { story: `${JOBS}restock-·-scan-and-confirm--phone-part-done`, ring: `T("button", "Undo")`, block: "center" },

    "insights-tabs": { story: `${JOBS}insights-·-room-by-room--phone-rooms`, ring: `document.querySelector('nav[aria-label="Parts"]')`, block: "start", inset: true },
    "insights-room": { story: `${JOBS}insights-·-room-by-room--phone-rooms`, ring: `T("button, li, section", "Cleaning closet")`, block: "center" },
    "insights-labels": { story: `${JOBS}insights-·-room-by-room--phone-ahead`, ring: `T("span", "From your sheets")?.parentElement`, block: "center" },
    "insights-ahead": { story: `${JOBS}insights-·-room-by-room--phone-ahead`, ring: `document.querySelector('[role=group][aria-label="Look ahead"]')`, block: "center" },

    "order-day": { story: `${JOBS}the-phone-job-by-job--phone-order-only`, ring: `document.querySelector("input[type=date]")`, block: "center" },
    "order-flagged": { story: `${JOBS}the-phone-job-by-job--phone-order-only`, ring: `T("li", "Nomi Spa Soak Tablets")`, block: "center", inset: true },
    "order-list": { story: `${COUNT}run-through-·-count-to-order--list`, ring: `document.querySelector('[aria-label^="How many"]')?.closest("[role=group], div")`, block: "center" },
    "order-vendors": { story: `${COUNT}run-through-·-count-to-order--orders`, ring: `T("section, li, article", "Costco")`, block: "start" },
    "order-prices": { story: `${COUNT}run-through-·-count-to-order--prices`, ring: `document.querySelector("input:not([type=date]):not([type=checkbox])")?.closest("label, div")`, block: "center" },
    "order-send": { story: `${COUNT}run-through-·-count-to-order--phone-send`, ring: `T("button, a", "email")`, block: "center" },

    "people-add": { story: `${DOOR}people-·-who-can-sign-in--phone-add`, ring: `document.querySelector("[data-directory]")`, block: "center" },
    "people-job": { story: `${DOOR}people-·-who-can-sign-in--phone-person`, ring: `document.querySelector("[data-jobs]")`, block: "start" },
    "people-status": { story: `${DOOR}people-·-who-can-sign-in--phone-list`, ring: `[...document.querySelectorAll("[data-status]")][3]`, block: "center" },
    "people-remove": { story: `${DOOR}people-·-who-can-sign-in--phone-person`, ring: `document.querySelector("[data-remove]")`, block: "center" },

    // Dec 24 · After the demo: the fifth job, and the steps that changed.
    "check-cant-find": { story: `${AFTER}check-·-can-t-find-it--phone-find`, ring: `T("button", "Can’t find it")`, block: "center" },

    "move-list": { story: `${AFTER}move-stock-·-box-to-wall--phone-list`, ring: `document.querySelector('section[aria-label="Flagged on the wall"] li')`, block: "center", inset: true },
    "move-scan": { story: `${AFTER}move-stock-·-box-to-wall--phone-scan`, ring: `T("[role=dialog] div", "Camera preview")`, block: "start", inset: true },
    "move-answer": { story: `${AFTER}move-stock-·-box-to-wall--phone-scanned`, ring: `T("[role=dialog] button", "Moved 1")`, block: "center" },
    "move-none": { story: `${AFTER}move-stock-·-box-to-wall--phone-list`, ring: `T('section[aria-label="Flagged on the wall"] button', "Box empty")`, block: "center" },
    "move-undo": { story: `${AFTER}move-stock-·-box-to-wall--phone-list`, ring: `T('section[aria-label="This week"] button', "Undo")`, block: "center" },

    "order-vendor-list": { story: `${AFTER}order-·-lists-for-vendors--phone-local-shop`, ring: `T("a, button", "Text this list")`, block: "center" },

    "people-add-number": { story: `${AFTER}people-·-numbers-salons-jobs--phone-add`, ring: `document.querySelector('[role=dialog] input[inputmode="tel"]')?.closest("label, div")`, block: "center" },
    "people-salon": { story: `${AFTER}people-·-numbers-salons-jobs--phone-two-jobs`, ring: `document.querySelector("[data-salons]")`, block: "center" },
    "people-jobs": { story: `${AFTER}people-·-numbers-salons-jobs--phone-one-job`, ring: `document.querySelector("[data-jobs]")`, block: "start" },
    "people-statuses": { story: `${AFTER}people-·-numbers-salons-jobs--phone-list`, ring: `[...document.querySelectorAll("[data-status]")][5]`, block: "center" },
    "people-number": { story: `${AFTER}people-·-numbers-salons-jobs--phone-one-job`, ring: `document.querySelector("[data-change-number]")`, block: "center" },
};

const only = process.argv[2];
let failed = 0;
for (const [name, recipe] of Object.entries(RECIPES)) {
    if (only && !name.startsWith(only)) continue;
    const png = join(tmp, `${name}.png`);
    const steps = [
        { wait: 3500 },
        ...(recipe.taps ?? []).flatMap((expr) => [{ eval: `(() => { ${HELPERS} return ${expr}; })()` }, { wait: 700 }]),
        { eval: `(() => { ${HELPERS} return ring(${recipe.ring}, ${JSON.stringify(recipe.block ?? "center")}, ${recipe.inset ? "true" : "false"}); })()` },
        { wait: 400 },
        { shot: png },
    ];
    const log = execFileSync("node", [join(root, "tools", "dev", "cdp.mjs"), base + encodeURIComponent(recipe.story).replace(/%2D/g, "-"), "390", "400", JSON.stringify(steps)], {
        env: { ...process.env, CDP_SCALE: "2" },
        encoding: "utf8",
    });
    const missing = log.includes("MISSING");
    if (missing) failed += 1;
    execFileSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "82", png, "--out", join(out, `${name}.jpg`)], { stdio: "ignore" });
    console.log(`${missing ? "MISSING" : "ok     "} ${name}  ${log.trim().split("\n").join(" ")}`);
}
if (failed) {
    console.error(`${failed} picture(s) could not find the thing to ring.`);
    process.exit(1);
}
