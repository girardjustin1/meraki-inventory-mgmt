import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { RunThrough } from "./run-through";
import { sampleLog } from "./weekly-log";

/**
 * The manager's page for the day the bulk order goes in. It starts from what the checker flagged
 * this week (who flagged it, and when), adds what the order history says will run low before the
 * order after this one, and then goes through the same steps as the run-through: the list, one
 * order per vendor, prices, send.
 *
 * An exploration for the Dec 23 review, not a screen of the app. The flags are whatever was
 * tapped on "Checker · Flag what is low" in this browser, by sample people. The quantities and
 * every price are sample values. Nothing is sent from this page.
 */
const meta: Meta<typeof RunThrough> = {
    title: "Reviews/Dec 23 · Count by room/Manager · Order day",
    component: RunThrough,
    parameters: { layout: "fullscreen" },
    args: { mode: "order-day" },
};
export default meta;
type Story = StoryObj<typeof RunThrough>;

const phone = { globals: { viewport: { value: "mobile", isRotated: false } } };
/** The fixed stories below always open the same way. Only "Try it" reads the flags made on the checker's page. */
const week = { persist: false, initialLog: sampleLog() };

/** The one to use. It reads what was flagged on "Checker · Flag what is low › Try it" and keeps your progress in this browser. */
export const TryIt: Story = { name: "Try it" };
/** A week under way: seven things flagged, three rooms looked at, one room not yet. */
export const Review: Story = { name: "Review · a week under way", args: week };
/** The same review on a phone. */
export const PhoneReview: Story = { ...phone, name: "Phone · review", args: week };
/** Nobody has flagged anything yet: only the order history has something to say. */
export const NothingFlagged: Story = { name: "Nothing flagged yet", args: { persist: false } };
/** The list that the review makes: what was flagged, and what is likely to run low. */
export const List: Story = { name: "The list", args: { ...week, initialStep: "list" } };
/** The last step is the run-through's own: each order with the ways its vendor can take it. */
export const Send: Story = { args: { ...week, initialStep: "send" } };
