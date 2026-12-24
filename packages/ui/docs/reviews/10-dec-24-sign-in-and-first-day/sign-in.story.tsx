import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SignInPage } from "./sign-in";

/**
 * The page before anything else. One button, because there is one way in: Google. Around it,
 * what the app is, what to do, and why the salon uses it, then a sentence for each thing that
 * can go wrong at the door.
 *
 * An exploration for the Dec 24 review, not a screen of the app. Nothing is connected to Google.
 */
const meta: Meta<typeof SignInPage> = {
    title: "Reviews/Dec 24 · Sign in and first day/Sign in",
    component: SignInPage,
    parameters: { layout: "fullscreen" },
    globals: { viewport: { value: "mobile", isRotated: false } },
};
export default meta;
type Story = StoryObj<typeof SignInPage>;

/** What it is, the one button, how to get in, and why. */
export const Phone: Story = {};
/** "Trouble getting in?" unfolded: the four things people ask at the door. */
export const PhoneHelp: Story = { name: "Phone · trouble getting in", args: { helpOpen: true } };
/** After the button is pressed: it says what Google is about to ask. */
export const PhoneOpening: Story = { name: "Phone · opening Google", args: { state: "opening" } };
/** A Google account the salon has not added. It shows the address that was tried, to show to a manager. */
export const PhoneNotOnList: Story = { name: "Phone · not on the list", args: { state: "not-on-list" } };
/** On the list, but nobody has chosen a job yet. */
export const PhoneNoJob: Story = { name: "Phone · no job set yet", args: { state: "no-job", attemptedEmail: "tech3@example.com" } };
/** The Google page was closed part way. */
export const PhoneCancelled: Story = { name: "Phone · not finished", args: { state: "cancelled" } };
/** After "Sign out", or on a new phone. */
export const PhoneSignedOut: Story = { name: "Phone · signed out", args: { state: "signed-out" } };
