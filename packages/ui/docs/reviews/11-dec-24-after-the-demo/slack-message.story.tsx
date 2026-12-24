import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SlackMessage } from "./slack-message";

/**
 * Staged: nothing is connected to Slack, and no message is sent. The idea is that the week's
 * work turns up where the salon already talks, as a message with one button, "I'll do this".
 * These three pictures show the wording and the states (new, taken, done) so the idea can be
 * judged before anything is built.
 *
 * An exploration for the round after the Dec 24 demo, not a screen of the app. It is drawn in
 * the prototype's own styles; the people and the counts are sample ones.
 */
const meta: Meta<typeof SlackMessage> = {
    title: "Reviews/Dec 24 · After the demo/Slack · “I’ll do this” (staged)",
    component: SlackMessage,
    parameters: { layout: "fullscreen" },
    globals: { viewport: { value: "mobile", isRotated: false } },
};
export default meta;
type Story = StoryObj<typeof SlackMessage>;

/** The check is finished: two tasks, each with one button. Tap one to see it change. */
export const PhoneNew: Story = { name: "Phone · two tasks, nobody yet" };
/** Somebody took both: everybody else sees that they are taken. */
export const PhoneTaken: Story = { name: "Phone · taken by somebody else", args: { state: "taken" } };
/** The person who took them, looking at their own tasks. */
export const PhoneMine: Story = { name: "Phone · taken by you", args: { state: "taken", takenBy: "Taylor Kim" } };
/** The work was done in the app, and the message says what came of it. */
export const PhoneDone: Story = { name: "Phone · done", args: { state: "done" } };
