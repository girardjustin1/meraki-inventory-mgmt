import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { FirstDay } from "./first-day";
import { FirstDayApp } from "./first-day-app";

/**
 * What a person sees the first time they sign in: a short lesson for the job that was set for
 * them. One job, one lesson. Several jobs, one lesson each, in any order. A step is one picture
 * of the app's own screen with the thing to tap ringed, one line to remember, and a sentence
 * under it. Check and restock end with a pretend go at it, where nothing is saved.
 *
 * An exploration for the Dec 24 review, not a screen of the app. The pictures show the
 * prototype's sample week and sample people.
 */
const meta: Meta<typeof FirstDay> = {
    title: "Reviews/Dec 24 · Sign in and first day/First day · a lesson for each job",
    component: FirstDay,
    parameters: { layout: "fullscreen" },
    globals: { viewport: { value: "mobile", isRotated: false } },
    args: { name: "Sam", jobs: ["check"] },
};
export default meta;
type Story = StoryObj<typeof FirstDay>;

/** The one to use: the sign-in page, then a sample person's lesson, then their job. "Show me how" and "Sign out" are in the menu afterwards. */
export const TryIt: Story = { name: "Try it", render: () => <FirstDayApp /> };

/** One job: the welcome names it, says what it means, and offers the lesson. */
export const PhoneWelcome: Story = { name: "Phone · welcome, one job" };
/** Step 1 of the check lesson: the phone's own question about the camera, the place most people stop. */
export const PhoneStepCamera: Story = { name: "Phone · check, the camera question", args: { initialStage: "steps" } };
/** Step 2: the scanner, ringed. */
export const PhoneStepScan: Story = { name: "Phone · check, point at the label", args: { initialStage: "steps", initialStep: 1 } };
/** Step 3: what Half, Low and Out mean. */
export const PhoneStepLevels: Story = { name: "Phone · check, how much is left", args: { initialStage: "steps", initialStep: 2 } };
/** The last step: there is no Save button, and a wrong tap can be changed. */
export const PhoneStepSaved: Story = { name: "Phone · check, no Save button", args: { initialStage: "steps", initialStep: 5 } };
/** The pretend shelf, before the scan. */
export const PhonePractice: Story = { name: "Phone · practice", args: { initialStage: "practice" } };
/** The pretend shelf, after an answer. */
export const PhonePracticeDone: Story = { name: "Phone · practice, answered", args: { initialStage: "practice", initialPractice: 2 } };
/** The end: put it on the Home Screen, and where to find the lesson again. */
export const PhoneDone: Story = { name: "Phone · ready", args: { initialStage: "done", initialFinished: ["check"] } };

/** The restocker's lesson starts with where the stock is coming from. */
export const PhoneRestock: Story = { name: "Phone · restock, step 1", args: { name: "Taylor", jobs: ["restock"], initialStage: "steps" } };
/** The restocker's pretend go: filled, or none to put out. */
export const PhoneRestockPractice: Story = {
    name: "Phone · restock, practice",
    args: { name: "Taylor", jobs: ["restock"], initialStage: "practice", initialPractice: 1 },
};
/** The insights lesson ends by saying the job only reads. */
export const PhoneInsights: Story = {
    name: "Phone · insights, looking only",
    args: { name: "Morgan", jobs: ["insights"], initialStage: "steps", initialStep: 4 },
};
/** The order lesson ends on the thing people worry about: nothing is sent until they send it. */
export const PhoneOrder: Story = { name: "Phone · order, sending", args: { name: "Jordan", jobs: ["order"], initialStage: "steps", initialStep: 4 } };

/** A manager who holds all four and sets jobs: five lessons, taken in any order. */
export const PhoneManager: Story = {
    name: "Phone · welcome, a manager",
    args: { name: "Jordan", jobs: ["check", "restock", "insights", "order"], setsJobs: true },
};
/** The same manager, two lessons in. */
export const PhoneManagerPartWay: Story = {
    name: "Phone · a manager, part way",
    args: { name: "Jordan", jobs: ["check", "restock", "insights", "order"], setsJobs: true, initialFinished: ["check", "restock"] },
};
/** The lesson only the two who set jobs get: adding people. */
export const PhonePeople: Story = {
    name: "Phone · people, step 1",
    args: { name: "Jordan", jobs: ["check", "restock", "insights", "order"], setsJobs: true, initialStage: "steps", initialTopic: "people" },
};
/** Opened later from the menu: "Show me how". */
export const PhoneAgain: Story = { name: "Phone · show me how, later", args: { returning: true, initialFinished: ["check"] } };
/** Signed in, but nobody has set a job. */
export const PhoneNoJob: Story = { name: "Phone · no job set", args: { jobs: [] } };
