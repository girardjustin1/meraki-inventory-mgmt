import { Users01 } from "@untitledui/icons";
import { TUTORIALS } from "../10-dec-24-sign-in-and-first-day/tutorials";
import type { AnyTopic, Picture, Tutorial, TutorialStep } from "../10-dec-24-sign-in-and-first-day/tutorials";
import { inOrder, jobInfo } from "./jobs";
import type { Job } from "./jobs";

/**
 * The first-day lessons as they stand after the Dec 24 demo. An exploration, not part of the app.
 *
 * The lesson player and four of the lessons are the round before's. What changed:
 *
 * - "Move stock" is new, with a pretend go at the end like check and restock have.
 * - The check lesson gains a step for "Can't find it".
 * - The order lesson's last step is about the list a vendor gets, which can now be a text.
 * - The people lesson is rewritten: people are added by mobile number, each has a salon, and
 *   staff can be given a second job.
 *
 * The new pictures are taken by `tools/dev/first-day-shots.mjs`, like the others.
 */

const screen = (file: string, alt: string): Picture => ({ kind: "screen", file, alt });
const cameraStep = TUTORIALS.check.steps.find((s) => s.picture.kind === "camera") as TutorialStep;

const withStep = (steps: TutorialStep[], after: string, step: TutorialStep) => {
    const at = steps.findIndex((s) => s.id === after);
    return at < 0 ? [...steps, step] : [...steps.slice(0, at + 1), step, ...steps.slice(at + 1)];
};

export const LESSONS: Partial<Record<AnyTopic, Tutorial>> = {
    check: {
        ...TUTORIALS.check,
        steps: withStep(TUTORIALS.check.steps, "levels", {
            id: "cant-find",
            title: "Should be there, and is not? Tap “Can’t find it”",
            body: "Use it when a thing has a place on the shelf and the place is empty, or you cannot see the bottle anywhere. It tells the others to look before anybody orders more.",
            tip: "Out means you looked and it is used up. Can’t find it means it may still be somewhere in the salon.",
            picture: screen("check-cant-find", "A scanned thing with Half, Low and Out, and under them a wide button, Can’t find it, ringed."),
        }),
    },
    move: {
        topic: "move",
        label: jobInfo("move").label,
        icon: jobInfo("move").icon,
        means: "When a color runs out on the wall, you bring a bottle from its box in back stock and tell the app you did.",
        practice: "move",
        steps: [
            {
                id: "list",
                title: "These colors are waiting for a bottle",
                body: "A checker flagged them on the wall, and each has spares in a box. The line names the box: the same letters and number that are written on it.",
                picture: screen("move-list", "The Move stock page. The first color under “Flagged on the wall” is ringed."),
            },
            { ...cameraStep, id: "move-camera" },
            {
                id: "scan",
                title: "Take the bottle out, then scan it",
                body: "Point the camera at the sticker on top of the bottle, or at its barcode. The app finds the color and its box.",
                tip: "No sticker and no barcode? Close the scanner and type the color’s code, or the code on the box.",
                picture: screen("move-scan", "The scanner open over the Move stock page, with its frame ringed."),
            },
            {
                id: "moved",
                title: "Tap “Moved 1”",
                body: "One tap for each bottle. The app takes one off the box by itself: you never type a number.",
                picture: screen("move-answer", "A scanned color with two buttons. “Moved 1” is ringed."),
            },
            {
                id: "none",
                title: "Nothing in the box? Tap “Box empty”",
                body: "That is as useful as a move. The person who orders sees that the box had none, and the color goes on their list.",
                picture: screen("move-none", "A color’s line with two buttons. “Box empty” is ringed."),
            },
            {
                id: "undo",
                title: "Tapped the wrong one? Undo it",
                body: "Everything you did this week is listed at the bottom, with your name and the time. Each line has an Undo.",
                picture: screen("move-undo", "The “This week” list at the bottom of the page. The Undo beside one line is ringed."),
            },
        ],
    },
    order: {
        ...TUTORIALS.order,
        steps: [
            ...TUTORIALS.order.steps,
            {
                id: "vendor-list",
                title: "A vendor can get the list as a text",
                body: "“Lists for vendors” writes one message for each vendor, with a list for each salon and the vendor’s own code first on every line. Text it or email it.",
                tip: "It opens your own Messages or mail app with the words written. Nothing goes until you press send there.",
                picture: screen("order-vendor-list", "The Lists for vendors page. The “Text this list” button is ringed."),
            },
        ],
    },
    people: {
        topic: "people",
        label: "People",
        icon: Users01,
        means: "You decide who can sign in, which salon they see, and which job their phone shows.",
        steps: [
            {
                id: "add",
                title: "Add a person by their mobile number",
                body: "Type their name and the number they carry. Only numbers on this list can sign in. There is no invite to send: tell them they are on the list.",
                picture: screen("people-add-number", "The “Add a person” sheet: a name, a mobile number, a salon and a first job. The number box is ringed."),
            },
            {
                id: "salon",
                title: "Choose their salon",
                body: "A person sees the salon they work at. Somebody who works at both can be given both, and picks which one they are standing in.",
                picture: screen("people-salon", "One person’s row, open. The two salon boxes are ringed."),
            },
            {
                id: "job",
                title: "Give them a job, or two",
                body: "One job is the usual: their phone opens straight on it. You can give one of the staff a second. A manager can hold any number.",
                picture: screen("people-jobs", "One person’s row, open. The list of jobs is ringed."),
            },
            {
                id: "status",
                title: "See who has signed in",
                body: "Each person shows where they have got to: not signed in yet, signed in, or finished the lesson and ready.",
                picture: screen("people-statuses", "The list of people. One person’s status line is ringed."),
            },
            {
                id: "number",
                title: "New number, or somebody leaves",
                body: "Change a number and their job and everything they entered stay with them. Take somebody off the list and they are signed out; what they entered stays, with their name on it.",
                picture: screen("people-number", "One person’s row, open. “Has a new number” and “Take off the list” are at the bottom; the first is ringed."),
            },
        ],
    },
};

/** The lessons a person is shown: one for each job they hold, in the order of a week, then the people one for those who set jobs. */
export const lessonsFor = (jobs: Job[], setsJobs: boolean): AnyTopic[] => [...inOrder(jobs), ...(setsJobs ? (["people"] as AnyTopic[]) : [])];

/** The picture files this round adds, for a check that none is missing. */
export const newPictureFiles = () =>
    Object.values(LESSONS)
        .flatMap((t) => t?.steps ?? [])
        .flatMap((s) => (s.picture.kind === "screen" ? [s.picture.file] : []))
        .filter((file, i, all) => all.indexOf(file) === i);
