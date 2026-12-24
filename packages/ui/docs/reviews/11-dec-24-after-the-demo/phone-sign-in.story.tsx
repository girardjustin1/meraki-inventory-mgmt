import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PhoneSignIn } from "./phone-sign-in";

/**
 * The page before anything else, now by mobile number. Most of the staff have no work Google
 * account, so the one button from the round before is replaced by a number and a six-digit code
 * sent by text. Around it, as before: what the app is, what to do, why the salon uses it, and a
 * sentence for each thing that can go wrong at the door.
 *
 * An exploration for the round after the Dec 24 demo, not a screen of the app. Nothing is
 * connected: no text is sent. The numbers are sample ones from the range kept for examples.
 */
const meta: Meta<typeof PhoneSignIn> = {
    title: "Reviews/Dec 24 · After the demo/Sign in · by phone number",
    component: PhoneSignIn,
    parameters: { layout: "fullscreen" },
    globals: { viewport: { value: "mobile", isRotated: false } },
};
export default meta;
type Story = StoryObj<typeof PhoneSignIn>;

const number = "19785550104";

/** What it is, the number box, how to get in, and why. */
export const Phone: Story = {};
/** A number typed and ready to send. */
export const PhoneTyped: Story = { name: "Phone · a number typed", args: { number } };
/** "Trouble getting in?" unfolded: the six things people ask at the door. */
export const PhoneHelp: Story = { name: "Phone · trouble getting in", args: { helpOpen: true } };
/** The text has gone: six boxes worth of code, and a way to change the number. */
export const PhoneCode: Story = { name: "Phone · type the code", args: { state: "code", number } };
/** The code does not match. */
export const PhoneWrongCode: Story = { name: "Phone · wrong code", args: { state: "wrong-code", number } };
/** The code was right, but too long ago. */
export const PhoneExpired: Story = { name: "Phone · code too old", args: { state: "expired", number } };
/** Too many wrong codes: a pause, and who to ask. */
export const PhoneLocked: Story = { name: "Phone · too many tries", args: { state: "locked", number } };
/** A number the salon has not added. It is told before any text is sent, and shows the number to show a manager. */
export const PhoneNotOnList: Story = { name: "Phone · not on the list", args: { state: "not-on-list", number: "19785550199" } };
/** On the list, but nobody has chosen a job yet. */
export const PhoneNoJob: Story = { name: "Phone · no job set yet", args: { state: "no-job", number: "19785550108" } };
/** After "Sign out", or on a new phone. */
export const PhoneSignedOut: Story = { name: "Phone · signed out", args: { state: "signed-out" } };
