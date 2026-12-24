import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PeopleList } from "./people-list";

/**
 * Who can sign in, the salon each person sees, and the job each person's phone shows. A person is
 * on the list by their mobile number. Staff normally hold one job, and the person who sets jobs
 * may give a second; a manager or the owner can hold any number. Only the owner and the one
 * manager the owner names open this page.
 *
 * An exploration for the round after the Dec 24 demo, not a screen of the app. The people and
 * the numbers are sample ones; the numbers are from the range kept for examples.
 */
const meta: Meta<typeof PeopleList> = {
    title: "Reviews/Dec 24 · After the demo/People · numbers, salons, jobs",
    component: PeopleList,
    parameters: { layout: "fullscreen" },
    globals: { viewport: { value: "mobile", isRotated: false } },
};
export default meta;
type Story = StoryObj<typeof PeopleList>;

const morgan = "19785550104";
const sam = "19785550106";

/** The one to use: add a person, set a salon and a job, change a number, take somebody off. Changes last until the page is reloaded. */
export const TryIt: Story = { name: "Try it" };
/** Eight on the list across both salons: who is ready, who stopped part way, who has never signed in, and one with no job. */
export const PhoneList: Story = { name: "Phone · the list" };
/** Only the people who work at Newburyport. */
export const PhoneOneSalon: Story = { name: "Phone · one salon", args: { initialFilter: "newburyport" } };
/** Adding a person: a name, a mobile number, a salon and a first job. */
export const PhoneAdd: Story = { name: "Phone · add a person", args: { initialAdd: true, initialName: "Jamie Rivera", initialNumber: "9785550142" } };
/** A number that is already on the list. */
export const PhoneAddTaken: Story = {
    name: "Phone · number already on the list",
    args: { initialAdd: true, initialName: "Jamie Rivera", initialNumber: "9785550104" },
};
/** One of the staff with two jobs: the limit, so the other three are held back and it says why. */
export const PhoneTwoJobs: Story = { name: "Phone · staff with two jobs", args: { initialOpen: morgan } };
/** One of the staff with one job, who stopped part way through the lesson. */
export const PhoneOneJob: Story = { name: "Phone · staff with one job", args: { initialOpen: sam } };
/** Somebody who has not signed in yet, and what to tell them. */
export const PhoneNotSignedIn: Story = { name: "Phone · not signed in yet", args: { initialOpen: "19785550107" } };
/** A person with a new number: the job and everything they entered stay with them. */
export const PhoneNewNumber: Story = { name: "Phone · a new number", args: { initialOpen: sam, initialRenumber: "9785550177" } };
/** Taking somebody off the list, asked once before it happens. */
export const PhoneRemove: Story = { name: "Phone · take off the list", args: { initialOpen: sam, initialRemoving: true } };
/** A manager, as the owner sees them: any number of jobs, and whether they may add people. */
export const PhoneManagerRow: Story = { name: "Phone · a manager", args: { initialOpen: "19785550103" } };
/** The same page for the named manager: managers' rows are the owner's to change. */
export const PhoneAsManager: Story = { name: "Phone · as the manager", args: { viewer: "manager", initialOpen: "19785550102" } };
