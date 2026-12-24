import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { sampleLogWithMoves } from "./boxes";
import { AfterTheDemoApp } from "./first-day-app";
import { FiveJobsApp } from "./five-jobs-app";

/**
 * The phone app with what the demo changed: five jobs, a salon for each person, sign-in by
 * mobile number, and two pages that come with the jobs ("Who did what" and "Lists for vendors").
 * What a person sees is still decided by the jobs they hold and by nothing else.
 *
 * An exploration for the round after the Dec 24 demo, not a screen of the app. The people and
 * their numbers are sample ones; items and rooms come from Meraki's spreadsheets.
 */
const meta: Meta<typeof FiveJobsApp> = {
    title: "Reviews/Dec 24 · After the demo/The phone · five jobs",
    component: FiveJobsApp,
    parameters: { layout: "fullscreen" },
    globals: { viewport: { value: "mobile", isRotated: false } },
    args: { persist: false, initialLog: sampleLogWithMoves() },
};
export default meta;
type Story = StoryObj<typeof FiveJobsApp>;

/** The one to use: type a sample number, any six digits, take the lesson, land on the job. "Show me how" and "Sign out" are in the menu. */
export const TryIt: Story = { name: "Try it · sign in to the job", render: () => <AfterTheDemoApp /> };
/** The manager who sets jobs: all five, both salons, and the three pages that come with them. */
export const PhoneManager: Story = { name: "Phone · a manager’s home" };
/** The same person standing in the other salon: every job follows the switch. */
export const PhoneOtherSalon: Story = { name: "Phone · the other salon", args: { salon: "newburyport" } };
/** One of the staff with two jobs: a short home page, and nothing else. */
export const PhoneTwoJobs: Story = { name: "Phone · staff with two jobs", args: { phone: "19785550104" } };
/** One of the staff with one job: the phone opens straight on it. */
export const PhoneOneJob: Story = { name: "Phone · staff with one job", args: { phone: "19785550106" } };
/** The menu: the person, their number, their salon, their jobs, and what comes with them. */
export const PhoneMenu: Story = { name: "Phone · menu", args: { initialMenu: true } };
/** One job and two salons: the salon switch is in the menu. */
export const PhoneMenuTwoSalons: Story = { name: "Phone · menu, one job and two salons", args: { phone: "19785550107", initialMenu: true } };
/** A manager who reads but does not order: "Who did what" without the vendor lists. */
export const PhoneReader: Story = { name: "Phone · a manager who does not order", args: { phone: "19785550103" } };
/** On the list with no job set. */
export const PhoneNoJob: Story = { name: "Phone · no job yet", args: { phone: "19785550108" } };
