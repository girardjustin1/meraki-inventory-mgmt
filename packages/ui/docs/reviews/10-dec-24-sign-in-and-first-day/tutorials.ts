import type { FC } from "react";
import { Users01 } from "@untitledui/icons";
import { jobInfo } from "../09-dec-24-four-jobs/jobs";
import type { Job } from "../09-dec-24-four-jobs/jobs";

/**
 * The first-day tutorials: one for each job, and one for the people who set the jobs.
 * An exploration for the Dec 24 review, not part of the app.
 *
 * Each step is one picture, one line to remember, and a sentence or two under it. The pictures
 * are the app's own screens with the thing to tap ringed, so what a person is shown is what they
 * will see a minute later. They are taken by `tools/dev/first-day-shots.mjs` and kept in
 * `public/first-day/`; they show the prototype's sample week.
 *
 * The steps were chosen from the places a person who does not use many apps is likely to stop:
 * the phone asking for the camera, a page with no Save button, three words for "how much is
 * left", a label that will not scan, and the fear of having tapped the wrong thing.
 */

/** What a tutorial is about: one of the four jobs, or setting the jobs. */
export type Topic = Job | "people";
/** With the job added after the Dec 24 demo: moving stock from a back-stock box to the wall. Its lesson is kept with that round. */
export type AnyTopic = Topic | "move";

/** What stands where the picture goes: a screen of the app, or a drawing for a thing that is not the app's own. */
export type Picture = { kind: "screen"; file: string; alt: string } | { kind: "camera" } | { kind: "look-only" };

export interface TutorialStep {
    id: string;
    /** The one line to remember. */
    title: string;
    body: string;
    /** A second, smaller sentence for the thing people ask next. */
    tip?: string;
    picture: Picture;
}

export interface Tutorial {
    topic: AnyTopic;
    label: string;
    icon: FC<{ className?: string }>;
    /** The job in one plain sentence, said to the person. */
    means: string;
    steps: TutorialStep[];
    /** A pretend go at it after the last step, where nothing is saved. */
    practice?: "check" | "restock" | "move";
}

const screen = (file: string, alt: string): Picture => ({ kind: "screen", file, alt });

const CAMERA_STEP: TutorialStep = {
    id: "camera",
    title: "Your phone asks to use the camera. Tap “Allow”.",
    body: "It asks once, the first time you scan. The camera only reads labels. It does not take or keep pictures.",
    tip: "Tapped “Don’t Allow” by mistake? You can still find things by room, and your manager can help you switch the camera back on.",
    picture: { kind: "camera" },
};

export const TUTORIALS: Record<Topic, Tutorial> = {
    check: {
        topic: "check",
        label: jobInfo("check").label,
        icon: jobInfo("check").icon,
        means: "You look at the shelves and tell the app what is running low. You do not count anything.",
        practice: "check",
        steps: [
            CAMERA_STEP,
            {
                id: "scan",
                title: "Point the camera at the label",
                body: "Hold the phone about a hand away from the barcode on a bottle, or the label on a shelf. It reads it by itself: there is nothing to press.",
                picture: screen("check-scan", "The scanner: the camera’s view with a frame in the middle, ringed."),
            },
            {
                id: "levels",
                title: "Say how much is left",
                body: "Half: about half is left. Low: nearly gone. Out: none left. One tap and it is done.",
                tip: "Not sure between two? Pick the lower one. It is better to flag a thing a little early.",
                picture: screen("check-levels", "A scanned thing with three buttons under it, Half, Low and Out, ringed."),
            },
            {
                id: "leave",
                title: "Leave everything else alone",
                body: "Anything you do not tap counts as fine. When you have looked at a room, that is all the app needs to know.",
                picture: screen("check-rooms", "The list of rooms. Rooms that were looked at have a check mark; one is ringed."),
            },
            {
                id: "find",
                title: "No label, or it will not scan?",
                body: "Close the scanner and find the thing by its room, or type a few letters of its name.",
                picture: screen("check-find", "The “Find a thing” box above the list of rooms, ringed."),
            },
            {
                id: "saved",
                title: "There is no Save button",
                body: "Each tap is kept right away, with your name and the time. Tapped the wrong thing? Open “Flagged” and tap the ✕ beside it. The flag comes off.",
                picture: screen("check-flagged", "The Flagged list: each thing shows who flagged it and when. The ✕ that takes a flag off is ringed."),
            },
        ],
    },
    restock: {
        topic: "restock",
        label: jobInfo("restock").label,
        icon: jobInfo("restock").icon,
        means: "You fill the things that were flagged as low, and tell the app when each one is done.",
        practice: "restock",
        steps: [
            {
                id: "source",
                title: "First, say where the stock is coming from",
                body: "Spare stock is what the salon already has put away. A delivery is a box that just arrived. Pick once; change it when you switch.",
                picture: screen("restock-source", "The top of the restock list. The “Filling from” switch, ringed."),
            },
            {
                id: "list",
                title: "This is your list",
                body: "Everything that was flagged, room by room, with what is out at the top. Each line says who flagged it and when.",
                picture: screen("restock-list", "The restock list, grouped by room. The first thing on it is ringed."),
            },
            { ...CAMERA_STEP, id: "restock-camera" },
            {
                id: "scan",
                title: "Fill it, then scan it",
                body: "Scan the bottle you just put out, or the label on its shelf. The app finds it on your list.",
                tip: "No label? Skip the scan and tap “Filled” on the list.",
                picture: screen("restock-scan", "The scanner open over the restock list, with its frame ringed."),
            },
            {
                id: "confirm",
                title: "Tap “Filled”, or “None to put out”",
                body: "Filled: you topped it up. None to put out: there was nothing left to bring. The person who orders sees your answer.",
                picture: screen("restock-confirm", "A scanned thing with two buttons, Filled and None to put out, ringed."),
            },
            {
                id: "undo",
                title: "Tapped the wrong one? Undo it",
                body: "What you have answered moves to “Done” at the bottom. Each line there has an Undo.",
                picture: screen("restock-undo", "The Done section of the restock list. The Undo beside one line is ringed."),
            },
        ],
    },
    insights: {
        topic: "insights",
        label: jobInfo("insights").label,
        icon: jobInfo("insights").icon,
        means: "You read what the checks and the orders add up to. You change nothing.",
        steps: [
            {
                id: "tabs",
                title: "Four pages, one question each",
                body: "Rooms: where are we low? Groups: which kinds of product? Trends: what are we ordering more of? Ahead: what runs out next?",
                picture: screen("insights-tabs", "The top of the dashboard. Its four tabs, Rooms, Groups, Trends and Ahead, are ringed."),
            },
            {
                id: "room",
                title: "A card for each room",
                body: "It says whether somebody looked at the room this week, and what is out, low or half there. Tap a card to open it.",
                picture: screen("insights-room", "The Rooms page. One room’s card is ringed."),
            },
            {
                id: "labels",
                title: "Every block says where its numbers come from",
                body: "Look for the small labels under a heading. They tell you whether a number comes from the salon’s own orders or from a count.",
                picture: screen("insights-labels", "A block on the Ahead page. The small labels under its heading are ringed."),
            },
            {
                id: "ahead",
                title: "Choose how far ahead to look",
                body: "On the Ahead page, pick 30, 60 or 90 days. The list of what is likely to run out follows your choice.",
                picture: screen("insights-ahead", "The Ahead page. The “Look ahead” switch, 30, 60 or 90 days, is ringed."),
            },
            {
                id: "look-only",
                title: "You cannot break anything here",
                body: "This job only reads. Nothing you tap changes a count, a flag or an order.",
                picture: { kind: "look-only" },
            },
        ],
    },
    order: {
        topic: "order",
        label: jobInfo("order").label,
        icon: jobInfo("order").icon,
        means: "You decide what to buy, check the prices, and send the order to each vendor.",
        steps: [
            {
                id: "day",
                title: "Start with the order day",
                body: "Pick the day you will place the order. The app works out what has to last until the order after it.",
                picture: screen("order-day", "The first step of the order. The order day box is ringed."),
            },
            {
                id: "flagged",
                title: "Go through what was flagged",
                body: "A tick means it goes on the order. Each line shows what the restocker answered: filled from spares, or none to put out.",
                tip: "A thing filled from a delivery is left off, and named under the list, so it is not ordered twice.",
                picture: screen("order-flagged", "The list of things flagged this week, each with a tick box. The first one is ringed."),
            },
            {
                id: "list",
                title: "Change how many, or leave a thing off",
                body: "The app suggests a number for each thing. Tap plus or minus to change it. Untick a line to leave it off this order.",
                picture: screen("order-list", "The list step. The plus and minus beside one thing’s number are ringed."),
            },
            {
                id: "vendors",
                title: "One order for each vendor",
                body: "The app splits your list by where each thing is bought, so you see what goes to whom before you look at prices.",
                picture: screen("order-vendors", "The orders step: one card for each vendor. The first card is ringed."),
            },
            {
                id: "prices",
                title: "Check the prices",
                body: "Fill in or correct what each thing costs. The total for each vendor adds up as you go.",
                picture: screen("order-prices", "The prices step. A price box is ringed."),
            },
            {
                id: "send",
                title: "“Send” opens your own email",
                body: "The order is written for you as a draft. Nothing goes to a vendor until you press send in your mail app.",
                picture: screen("order-send", "The send step. The “Email a purchase order” choice is ringed."),
            },
        ],
    },
    people: {
        topic: "people",
        label: "People",
        icon: Users01,
        means: "You decide who can sign in, and which job each person’s phone shows.",
        steps: [
            {
                id: "add",
                title: "Add people by their Google address",
                body: "Pick them from the salon’s Google accounts, or type an address. Only people on this list can sign in.",
                picture: screen("people-add", "The “Add people” sheet, listing the salon’s Google accounts. The list is ringed."),
            },
            {
                id: "job",
                title: "Give each person a job",
                body: "Staff get one job, and their phone opens straight on it. A manager can hold several.",
                picture: screen("people-job", "One person’s row, open. The list of jobs to pick from is ringed."),
            },
            {
                id: "status",
                title: "See who has signed in",
                body: "Each person shows where they have got to: not signed in yet, signed in, or finished the tutorial and ready.",
                picture: screen("people-status", "The list of people. One person’s status line is ringed."),
            },
            {
                id: "remove",
                title: "Somebody leaves? Take them off the list",
                body: "They are signed out and cannot get back in. What they entered stays, with their name on it.",
                picture: screen("people-remove", "One person’s row, open. “Take off the list” is ringed."),
            },
        ],
    },
};

/** The tutorials a person is shown: one for each job they hold, in the order of a week, then the people one for those who set jobs. */
export const topicsFor = (jobs: Job[], setsJobs: boolean): Topic[] => [...jobs, ...(setsJobs ? (["people"] as Topic[]) : [])];

/** Every picture file the tutorials use, for the script that takes them and for a check that none is missing. */
export const pictureFiles = () =>
    Object.values(TUTORIALS)
        .flatMap((t) => t.steps)
        .flatMap((s) => (s.picture.kind === "screen" ? [s.picture.file] : []));
