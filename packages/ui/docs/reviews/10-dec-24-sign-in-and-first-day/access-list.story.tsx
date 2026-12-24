import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { AccessList } from "./access-list";

/**
 * Who can sign in, and the job each person's phone shows. A person is put on the list by their
 * Google address and given a job before they ever sign in; the list then follows them from "has
 * not signed in yet" to "ready". Only the owner and the one manager the owner names open it.
 *
 * An exploration for the Dec 24 review, not a screen of the app. The people, the addresses and
 * the list of Google accounts are sample ones; nothing is connected to Google.
 */
const meta: Meta<typeof AccessList> = {
    title: "Reviews/Dec 24 · Sign in and first day/People · who can sign in",
    component: AccessList,
    parameters: { layout: "fullscreen" },
    globals: { viewport: { value: "mobile", isRotated: false } },
};
export default meta;
type Story = StoryObj<typeof AccessList>;

/** The one to use: add people, set a job, take somebody off. Changes last until the page is reloaded. */
export const TryIt: Story = { name: "Try it" };
/** Five on the list: three ready, one part way through the tutorial, one who has never signed in. */
export const PhoneList: Story = { name: "Phone · the list" };
/** Adding from the salon's Google accounts, two ticked. */
export const PhoneAdd: Story = { name: "Phone · add from Google", args: { initialAdd: "google", initialPicked: ["tech3@example.com", "tech4@example.com"] } };
/** Adding by typing, with an address that is not whole yet. */
export const PhoneAddTyped: Story = { name: "Phone · type an address", args: { initialAdd: "typed", initialTyped: "jamie.rivera@" } };
/** One of the staff: pick one job. This person stopped part way through the tutorial. */
export const PhonePerson: Story = { name: "Phone · one of the staff", args: { initialOpen: "tech1@example.com" } };
/** Somebody who has not signed in yet, and what to tell them. */
export const PhoneNotSignedIn: Story = { name: "Phone · not signed in yet", args: { initialOpen: "tech2@example.com" } };
/** A manager, as the owner sees them: a switch for each job, and whether they may add people. */
export const PhoneManagerRow: Story = { name: "Phone · a manager", args: { initialOpen: "lynnfield.manager@example.com" } };
/** Taking somebody off the list, asked once before it happens. */
export const PhoneRemove: Story = { name: "Phone · take off the list", args: { initialOpen: "tech1@example.com", initialRemoving: true } };
/** The same page for the named manager: their own jobs are set by the owner. */
export const PhoneAsManager: Story = { name: "Phone · as the manager", args: { viewer: "manager", initialOpen: "lynnfield.manager@example.com" } };
