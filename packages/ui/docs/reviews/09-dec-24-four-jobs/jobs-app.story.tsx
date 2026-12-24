import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { sampleLogRestocked } from "../08-dec-23-count-by-room/weekly-log";
import { JobsApp } from "./jobs-app";

/**
 * One phone app, four jobs: check, restock, insights, order. What shows is decided by which jobs
 * are switched on for the person holding the phone. One job: the phone opens straight on it.
 * Several: a home page with a card for each. A job that is off is not shown at all.
 *
 * An exploration for the Dec 24 review, not a screen of the app. The people are sample people.
 * Which jobs each holds starts from the app's own permissions and can be changed with the
 * switches in the menu, which are there for this review only.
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

/** The one to use. It keeps the week in this browser, so a flag made as one person is there for the next. Open the menu to switch person or turn a job on or off. */
export const TryIt: Story = { name: "Try it" };
/** All four jobs switched on: the home page has a card for each, in the order of a week. */
export const PhoneAllFour: Story = { name: "Phone · all four jobs", args: { ...week, person: "u-mgr-lyn" } };
/** One job, check: the phone opens on the rooms and there is nowhere else to go. */
export const PhoneCheckOnly: Story = { name: "Phone · check only", args: { ...week, person: "u-tech-1" } };
/** The same person, opened on the scanner. */
export const PhoneCheckScanner: Story = { name: "Phone · check only, scanner", args: { ...week, person: "u-tech-1", initialScan: true } };
/** Two jobs, as the front desk has today: check and restock. */
export const PhoneCheckAndRestock: Story = { name: "Phone · check and restock", args: { ...week, person: "u-fd-lyn" } };
/** One job, restock: scan what was filled and confirm it. */
export const PhoneRestockOnly: Story = { name: "Phone · restock only", args: { ...week, person: "u-tech-2", jobs: ["restock"] } };
/** One job, insights: the dashboard, with nothing on it that can be changed. */
export const PhoneInsightsOnly: Story = { name: "Phone · insights only", args: { ...week, person: "u-owner", jobs: ["insights"] } };
/** One job, order: the order day. */
export const PhoneOrderOnly: Story = { name: "Phone · order only", args: { ...week, person: "u-mgr-lyn", jobs: ["order"] } };
/** The menu: the person, the jobs they hold, and the switches that decide it. */
export const PhoneMenu: Story = { name: "Phone · the menu", args: { ...week, person: "u-fd-lyn", initialMenu: true } };
/** The list of sample people, each with the jobs they hold. */
export const PhoneMenuPeople: Story = { name: "Phone · the menu, people", args: { ...week, person: "u-fd-lyn", initialMenu: true, initialSwitching: true } };
/** Nothing switched on: the phone says so and offers nothing. */
export const PhoneNoJobs: Story = { name: "Phone · no jobs", args: { ...week, person: "u-tech-1", jobs: [] } };
