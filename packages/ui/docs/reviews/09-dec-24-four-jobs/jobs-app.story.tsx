import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { sampleLogRestocked } from "../08-dec-23-count-by-room/weekly-log";
import { JobsApp } from "./jobs-app";

/**
 * One phone app, four jobs: check, restock, insights, order. What shows is decided by the jobs
 * the person holding the phone has. Staff hold one job: the phone opens straight on it. A manager
 * or the owner can hold several: a home page with a card for each. A job a person does not hold
 * is not shown at all.
 *
 * An exploration for the Dec 24 review, not a screen of the app. The people are sample people.
 * Which jobs each holds starts from the app's own permissions and is changed on the "People and
 * jobs" page, which only the owner and one named manager can open.
 */
const meta: Meta<typeof JobsApp> = {
    title: "Reviews/Dec 24 · Four jobs on a phone/The phone, job by job",
    component: JobsApp,
    parameters: { layout: "fullscreen" },
    globals: { viewport: { value: "mobile", isRotated: false } },
};
export default meta;
type Story = StoryObj<typeof JobsApp>;

/** The fixed stories always open the same way: a week under way, with two things filled and one with none to put out. */
const week = { persist: false, initialLog: sampleLogRestocked() };

/** The one to use. It keeps the week in this browser, so a flag made as one person is there for the next. Open the menu to become another sample person; as the owner or the manager, open "People and jobs" to change who does what. */
export const TryIt: Story = { name: "Try it" };
/** A manager with all four jobs: the home page has a card for each, in the order of a week, and one for the people page. */
export const PhoneAllFour: Story = { name: "Phone · all four jobs", args: { ...week, person: "u-mgr-lyn" } };
/** One job, check: the phone opens on the scanner. */
export const PhoneCheckOnly: Story = { name: "Phone · check only", args: { ...week, person: "u-tech-1" } };
/** The same person with the scanner closed: the room list and the find field, for a thing with no label to read. */
export const PhoneCheckList: Story = { name: "Phone · check only, room list", args: { ...week, person: "u-tech-1", initialScan: false } };
/** A manager who holds two jobs, check and restock. */
export const PhoneCheckAndRestock: Story = { name: "Phone · check and restock", args: { ...week, person: "u-mgr-lyn", jobs: ["check", "restock"] } };
/** One job, restock: scan what was filled and confirm it. */
export const PhoneRestockOnly: Story = { name: "Phone · restock only", args: { ...week, person: "u-tech-2" } };
/** One job, insights: the dashboard, with nothing on it that can be changed. */
export const PhoneInsightsOnly: Story = { name: "Phone · insights only", args: { ...week, person: "u-fd-lyn", jobs: ["insights"] } };
/** One job, order: the order day. */
export const PhoneOrderOnly: Story = { name: "Phone · order only", args: { ...week, person: "u-mgr-lyn", jobs: ["order"] } };
/** The menu of somebody with one job: the person, and that job. */
export const PhoneMenu: Story = { name: "Phone · the menu, one job", args: { ...week, person: "u-tech-2", initialMenu: true } };
/** The menu of a manager who sets jobs: four jobs, and the way to the people page. */
export const PhoneMenuManager: Story = { name: "Phone · the menu, a manager", args: { ...week, person: "u-mgr-lyn", initialMenu: true } };
/** The list of sample people, each with the jobs they hold. */
export const PhoneMenuPeople: Story = { name: "Phone · the menu, people", args: { ...week, person: "u-mgr-lyn", initialMenu: true, initialSwitching: true } };
/** No job: the phone says so and offers nothing. */
export const PhoneNoJobs: Story = { name: "Phone · no job", args: { ...week, person: "u-tech-1", jobs: [] } };
/** People and jobs, as the owner: who holds each job, and everybody at the salon. */
export const PhonePeople: Story = { name: "Phone · people and jobs", args: { ...week, person: "u-owner", open: "people" } };
/** A member of staff unfolded: one job, picked from a list. */
export const PhonePeopleStaff: Story = {
    name: "Phone · people, one of the staff",
    args: { ...week, person: "u-owner", open: "people", initialPerson: "u-fd-lyn" },
};
/** A manager unfolded, as the owner: a switch for each job, and whether they may set people's jobs. */
export const PhonePeopleManager: Story = {
    name: "Phone · people, a manager",
    args: { ...week, person: "u-owner", open: "people", initialPerson: "u-mgr-lyn" },
};
/** The same page as the named manager: they set the staff's jobs, not the owner's and not their own. */
export const PhonePeopleAsManager: Story = {
    name: "Phone · people, as the manager",
    args: { ...week, person: "u-mgr-lyn", open: "people", initialPerson: "u-mgr-lyn" },
};
