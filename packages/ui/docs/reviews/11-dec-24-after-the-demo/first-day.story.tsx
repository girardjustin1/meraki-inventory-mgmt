import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { FirstDay } from "../10-dec-24-sign-in-and-first-day/first-day";
import { LESSONS } from "./lessons";

/**
 * The first-day lessons that changed after the demo. The lesson player and the other lessons are
 * the round before's. New here: a lesson for "Move stock" with a pretend go at the end, a step
 * for "Can't find it" in the check lesson, a step about texting a vendor in the order lesson,
 * and a people lesson rewritten around mobile numbers, salons and a second job. Every lesson can
 * still be skipped, and watched again later from the menu.
 *
 * An exploration for the round after the Dec 24 demo, not a screen of the app. The pictures show
 * the prototype's sample week and sample people.
 */
const meta: Meta<typeof FirstDay> = {
    title: "Reviews/Dec 24 · After the demo/First day · the lessons that changed",
    component: FirstDay,
    parameters: { layout: "fullscreen" },
    globals: { viewport: { value: "mobile", isRotated: false } },
    args: { name: "Sam", jobs: [], topics: ["move"], tutorials: LESSONS },
};
export default meta;
type Story = StoryObj<typeof FirstDay>;

/** One job, the new one: the welcome names it and offers the lesson. */
export const PhoneWelcome: Story = { name: "Phone · welcome, move stock" };
/** Step 1: the colors waiting for a bottle. */
export const PhoneMoveList: Story = { name: "Phone · move, the list", args: { initialStage: "steps" } };
/** Step 4: one tap for each bottle. */
export const PhoneMoveMoved: Story = { name: "Phone · move, one tap a bottle", args: { initialStage: "steps", initialStep: 3 } };
/** Step 5: an empty box is an answer too. */
export const PhoneMoveNone: Story = { name: "Phone · move, the box is empty", args: { initialStage: "steps", initialStep: 4 } };
/** The pretend go, scanned. */
export const PhoneMovePractice: Story = { name: "Phone · move, practice", args: { initialStage: "practice", initialPractice: 1 } };
/** Two jobs: one lesson each, in any order. */
export const PhoneTwoJobs: Story = { name: "Phone · welcome, two jobs", args: { name: "Morgan", jobs: ["check"], topics: ["check", "move"] } };
/** The check lesson's new step. */
export const PhoneCantFind: Story = {
    name: "Phone · check, can’t find it",
    args: { name: "Morgan", jobs: ["check"], topics: ["check"], initialStage: "steps", initialStep: 3 },
};
/** The order lesson's new last step. */
export const PhoneVendorList: Story = {
    name: "Phone · order, text a vendor",
    args: { name: "Jordan", jobs: ["order"], topics: ["order"], initialStage: "steps", initialStep: 6 },
};
/** The people lesson, step 1: a mobile number, not an address. */
export const PhonePeople: Story = {
    name: "Phone · people, add by number",
    args: { name: "Jordan", jobs: [], topics: ["people"], initialStage: "steps" },
};
/** The people lesson, step 3: one job, or two. */
export const PhonePeopleJobs: Story = {
    name: "Phone · people, a job or two",
    args: { name: "Jordan", jobs: [], topics: ["people"], initialStage: "steps", initialStep: 2 },
};
/** A manager who holds all five and sets jobs: six lessons. */
export const PhoneManager: Story = {
    name: "Phone · welcome, a manager",
    args: { name: "Jordan", jobs: ["check", "restock", "insights", "order"], topics: ["check", "move", "restock", "insights", "order", "people"] },
};
