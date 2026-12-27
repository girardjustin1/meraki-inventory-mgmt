"use client";

import type { ReactNode } from "react";
import { FirstDay } from "../../../../packages/ui/docs/reviews/10-dec-24-sign-in-and-first-day/first-day";
import type { WeeklyLog } from "../../../../packages/ui/docs/reviews/08-dec-23-count-by-room/weekly-log";
import { Restock } from "../../../../packages/ui/docs/reviews/09-dec-24-four-jobs/restock";
import { sampleLogWithMoves } from "../../../../packages/ui/docs/reviews/11-dec-24-after-the-demo/boxes";
import { AfterTheDemoApp } from "../../../../packages/ui/docs/reviews/11-dec-24-after-the-demo/first-day-app";
import type { AfterTheDemoAppProps } from "../../../../packages/ui/docs/reviews/11-dec-24-after-the-demo/first-day-app";
import { FiveJobsApp } from "../../../../packages/ui/docs/reviews/11-dec-24-after-the-demo/five-jobs-app";
import type { CheckScreenProps, FiveJobsAppProps } from "../../../../packages/ui/docs/reviews/11-dec-24-after-the-demo/five-jobs-app";
import { LESSONS } from "../../../../packages/ui/docs/reviews/11-dec-24-after-the-demo/lessons";
import { MoveStock } from "../../../../packages/ui/docs/reviews/11-dec-24-after-the-demo/move-stock";
import { PeopleList } from "../../../../packages/ui/docs/reviews/11-dec-24-after-the-demo/people-list";
import { PhoneSignIn } from "../../../../packages/ui/docs/reviews/11-dec-24-after-the-demo/phone-sign-in";
import { VendorLists } from "../../../../packages/ui/docs/reviews/11-dec-24-after-the-demo/vendor-lists";
import { PickThenStatus } from "../../../../packages/ui/docs/reviews/12-dec-24-check-and-move/pick-then-status";
import type { PickThenStatusProps } from "../../../../packages/ui/docs/reviews/12-dec-24-check-and-move/pick-then-status";

/**
 * The phone screens the scenarios menu opens, by name. They are the explorations from the review
 * rounds (packages/ui/docs/reviews), run live here; when a newer round replaces one, change it in
 * this file. Each opens on the same sample week every time and keeps nothing, except the way in
 * ("whole" and "door"), which remembers the week in this browser so one job's work reaches the next.
 */

/**
 * The newest check: pick, say what it is, where it goes or what was refilled, review, send. The
 * move job opens all of it; the check job alone has the signs.
 */
const checkScreen = ({ canFlag, canMove, canFill, location, persist, initialLog, checker, onMenu, onOrder }: CheckScreenProps) => (
    <PickThenStatus {...{ location, persist, initialLog, checker, onMenu, onOrder, canFlag, canMove, canFill }} />
);

const app = (person: string, props: Partial<FiveJobsAppProps> = {}) => (
    <FiveJobsApp persist={false} initialLog={sampleLogWithMoves()} phone={person} initialScan={false} mergeMove checkScreen={checkScreen} {...props} />
);

/** The way in, which carries on to the lesson and the job once a code is typed. No list of sample numbers: a tap on the box fills one in. */
const door = (props: AfterTheDemoAppProps = {}) => <AfterTheDemoApp mergeMove checkScreen={checkScreen} sampleList={false} {...props} />;

const OWNER = "19785550101";
const MANAGER = "19785550102";
const READER = "19785550103";
const CHECK_MOVE = "19785550104";
const CHECK = "19785550105";
const MOVE = "19785550106";
const RESTOCK = "19785550107";
const NO_JOB = "19785550108";

/** Three things picked, two of them already with a sign. */
const PICKS = ["sup-purell-hand-sanitizer", "sup-swiffer-wet-jet", "pol-opi-wh02"];
const at = "2026-12-24T09:21:00";
const partWay = (by: string) => ({
    flags: { "sup-purell-hand-sanitizer": { level: "out" as const, by, at }, "pol-opi-wh02": { level: "low" as const, by, at } },
    rooms: {},
});
/** The same, with the hand sanitizer refilled from spare stock on the same visit. */
const refilled = (by: string): WeeklyLog => ({
    ...partWay(by),
    fills: { "sup-purell-hand-sanitizer": { result: "filled", from: "spares", by, at: "2026-12-24T09:26:00" } },
});
const steps = (props: Partial<PickThenStatusProps>) => (
    <PickThenStatus persist={false} initialLog={partWay("u-fd-lyn")} initialPicks={PICKS} canFill {...props} />
);

/** A mop that went from the closet to the wax room: what the review and receipt show for somebody whose job is moving. */
const MOVED = {
    id: "sample/mop",
    itemId: "sup-swiffer-wet-jet",
    result: "moved" as const,
    what: "",
    from: "Cleaning closet",
    to: "Wax room",
};
/** Somebody whose one job is moving stock. They give the signs too, so their steps are the whole check. */
const mover = (props: Partial<PickThenStatusProps>) => steps({ checker: "u-tech-1", initialLog: partWay("u-tech-1"), initialStep: "status", ...props });

/**
 * One week at Lynnfield for the story at the top of the menu. Before the delivery, the only refill
 * is the checker's own, from spare stock. After it, two things on the order have been put away.
 */
const TOWEL = "sup-berkley-jensen-paper-towel-ultra-strong";
const DETERGENT = "sup-laundry-detergent";
const storyWeek = (delivered = false): WeeklyLog => {
    const log = sampleLogWithMoves();
    const today = (hour: number, minute: number) => {
        const d = new Date();
        d.setHours(hour, minute, 0, 0);
        return d.toISOString();
    };
    const kept = Object.fromEntries(Object.entries(log.fills ?? {}).filter(([id]) => id.startsWith("pol-")));
    return {
        ...log,
        fills: {
            ...kept,
            "sup-purell-hand-sanitizer": { result: "filled", from: "spares", by: "u-fd-lyn", at: today(9, 26) },
            ...(delivered
                ? {
                      [TOWEL]: { result: "filled" as const, from: "delivery" as const, by: "u-tech-2", at: today(14, 10) },
                      [DETERGENT]: { result: "filled" as const, from: "delivery" as const, by: "u-tech-2", at: today(14, 12) },
                  }
                : {}),
        },
    };
};

export const PHONE_SCREENS = {
    // The week in order, from the way in to the delivery being put away.
    "story-door": () => door(),
    "story-pick": () => steps({ initialStep: "pick", initialLog: undefined, initialFilters: { room: "Cleaning Closet" } }),
    "story-status": () => steps({ initialStep: "status" }),
    "story-move": () => steps({ initialStep: "status", initialTab: "move", initialMoving: ["sup-swiffer-wet-jet"] }),
    "story-refill": () => steps({ initialStep: "status", initialTab: "fill", initialLog: refilled("u-fd-lyn") }),
    "story-review": () => steps({ initialStep: "review", initialLog: refilled("u-fd-lyn"), initialSent: [MOVED] }),
    "story-sent": () => steps({ initialStep: "sent", initialLog: refilled("u-fd-lyn"), initialSent: [MOVED] }),
    "story-home": () => app(MANAGER, { initialLog: storyWeek() }),
    "story-insights": () => app(MANAGER, { open: "insights", initialLog: storyWeek() }),
    "story-order": () => app(MANAGER, { open: "order", initialLog: storyWeek() }),
    "story-lists": () => app(MANAGER, { open: "lists", initialLog: storyWeek() }),
    "story-texted": () => <VendorLists initialSupplier="local-shop" initialSent="text" />,
    "story-delivery": () => <Restock persist={false} initialLog={storyWeek()} person="u-tech-2" initialFrom="delivery" />,
    "story-timeline": () => app(OWNER, { open: "timeline", initialLog: storyWeek(true) }),

    whole: () => door(),
    door: () => door(),
    "door-code": () => door({ initialDoor: "code", initialNumber: CHECK_MOVE }),
    "door-wrong": () => door({ initialDoor: "wrong-code", initialNumber: CHECK_MOVE }),
    "door-locked": () => <PhoneSignIn state="locked" number={CHECK_MOVE} />,
    "door-stranger": () => door({ initialDoor: "not-on-list", initialNumber: "19785550199" }),

    "owner-home": () => app(OWNER),
    "owner-people": () => app(OWNER, { open: "people" }),
    "owner-add": () => <PeopleList initialAdd initialName="Jamie Rivera" initialNumber="9785550142" />,
    "owner-second-job": () => <PeopleList initialOpen={CHECK_MOVE} />,
    "owner-manager": () => <PeopleList initialOpen={READER} />,
    "owner-remove": () => <PeopleList initialOpen={MOVE} initialRemoving />,
    "owner-timeline": () => app(OWNER, { open: "timeline" }),

    "manager-home": () => app(MANAGER),
    "manager-lesson": () => (
        <FirstDay
            name="Jordan"
            jobs={["check", "restock", "insights", "order"]}
            topics={["check", "move", "restock", "insights", "order", "people"]}
            tutorials={LESSONS}
        />
    ),
    "manager-check": () => app(MANAGER, { open: "check" }),
    "manager-insights": () => app(MANAGER, { open: "insights" }),
    "manager-order": () => app(MANAGER, { open: "order" }),
    "manager-lists": () => app(MANAGER, { open: "lists" }),
    "manager-texted": () => <VendorLists initialSupplier="local-shop" initialSent="text" />,
    "manager-people": () => app(MANAGER, { open: "people" }),
    "manager-other-salon": () => app(MANAGER, { salon: "newburyport" }),
    "manager-menu": () => app(MANAGER, { initialMenu: true }),

    "reader-home": () => app(READER),
    "reader-insights": () => app(READER, { open: "insights" }),
    "reader-timeline": () => app(READER, { open: "timeline" }),
    "reader-menu": () => app(READER, { initialMenu: true }),

    "both-open": () => app(CHECK_MOVE),
    "both-status": () => steps({ initialStep: "status" }),
    "both-move": () => steps({ initialStep: "status", initialTab: "move", initialMoving: ["pol-opi-wh02"] }),
    "both-move-to": () =>
        steps({ initialStep: "status", initialTab: "move", initialMoving: ["pol-opi-wh02", "sup-swiffer-wet-jet"], initialDestination: true }),
    "both-refill": () => steps({ initialStep: "status", initialTab: "fill", initialLog: refilled("u-fd-lyn") }),
    "both-filters": () => steps({ initialStep: "pick", initialSheet: true }),
    "both-by-status": () => steps({ initialStep: "pick", initialPicks: [], initialLog: sampleLogWithMoves(), initialFilters: { sign: "any" } }),
    "both-brands": () => steps({ initialStep: "pick", initialSheet: true, initialList: "brand" }),
    "both-review": () => steps({ initialStep: "review" }),
    "both-sent": () => steps({ initialStep: "sent" }),
    "both-nothing": () => steps({ initialLog: undefined, initialStep: "review" }),
    "both-menu": () => app(CHECK_MOVE, { initialMenu: true }),

    "check-lesson": () => <FirstDay name="Casey" jobs={["check"]} topics={["check"]} tutorials={LESSONS} />,
    "check-open": () => app(CHECK),
    "check-status": () =>
        steps({
            initialStep: "status",
            canMove: false,
            canFill: false,
            checker: "u-fd-nbp",
            location: "newburyport",
            // The polish wall is Lynnfield's, so only the two supplies.
            initialPicks: PICKS.slice(0, 2),
            initialLog: partWay("u-fd-nbp"),
        }),
    "check-menu": () => app(CHECK, { initialMenu: true }),

    "move-lesson": () => <FirstDay name="Sam" jobs={["check"]} topics={["check", "move"]} tutorials={LESSONS} />,
    "move-practice": () => <FirstDay name="Sam" jobs={[]} topics={["move"]} tutorials={LESSONS} initialStage="practice" initialPractice={1} />,
    "move-open": () => app(MOVE),
    "move-status": () => mover({}),
    "move-side": () => mover({ initialTab: "move", initialMoving: ["pol-opi-wh02"] }),
    "move-refill": () => mover({ initialTab: "fill", initialLog: refilled("u-tech-1") }),
    "move-review": () => mover({ initialStep: "review", initialSent: [MOVED] }),
    "move-sent": () => mover({ initialStep: "sent", initialSent: [MOVED] }),
    "move-scanned": () => <MoveStock persist={false} initialLog={sampleLogWithMoves()} person="u-tech-1" initialScanItem="pol-opi-pk01" />,
    "move-menu": () => app(MOVE, { initialMenu: true }),

    "restock-lesson": () => <FirstDay name="Taylor" jobs={["restock"]} topics={["restock"]} tutorials={LESSONS} />,
    "restock-open": () => app(RESTOCK),
    "restock-scan": () => app(RESTOCK, { initialScan: true }),
    "restock-menu": () => app(RESTOCK, { initialMenu: true }),

    "none-door": () => <PhoneSignIn state="no-job" number={NO_JOB} />,
    "none-open": () => app(NO_JOB),
} satisfies Record<string, () => ReactNode>;

export type PhoneScreenId = keyof typeof PHONE_SCREENS;
