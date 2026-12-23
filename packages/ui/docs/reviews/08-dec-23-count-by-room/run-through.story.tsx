import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { RunThrough } from "./run-through";

/**
 * One page that goes from the shelf to a sent order: count, build the list, split it into one
 * order per vendor, check the prices, send.
 *
 * An exploration for the Dec 23 review, not a screen of the app. The catalog, the rooms, the
 * vendors, the reorder rule and the wording of the email and the pick list are the prototype's
 * own. The quantities and every price are sample values. Nothing is sent from this page.
 */
const meta: Meta<typeof RunThrough> = {
    title: "Reviews/Dec 23 · Count by room/Run-through · count to order",
    component: RunThrough,
    parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj<typeof RunThrough>;

const phone = { globals: { viewport: { value: "mobile", isRotated: false } } };
/** The fixed stories below always open on their step. Only "Try it" remembers where you were. */
const fixed = { persist: false };

/** The one to use: start at the count and go through to the send step. Progress is kept in this browser until "Start over". */
export const TryIt: Story = { name: "Try it" };
/** The same page on a phone. */
export const PhoneTryIt: Story = { ...phone, name: "Phone · try it", args: fixed };
/** The list, after two things were counted today: one came up empty, one came up low. */
export const List: Story = {
    name: "The list",
    args: { ...fixed, initialStep: "list", initialEntries: { "sup-cnc-acetone": { qty: 0 }, "sup-kds-orange-sugar-scrub": { fill: "empty" } } },
};
/** The list split into one order for each vendor. */
export const Orders: Story = { name: "One order per vendor", args: { ...fixed, initialStep: "orders" } };
/** Placeholder prices in gray, with a field to type the real one over each. */
export const Prices: Story = { args: { ...fixed, initialStep: "prices" } };
/** Each order with the ways its vendor can take it, and the email or pick list the app writes. */
export const Send: Story = { args: { ...fixed, initialStep: "send" } };
/** The send step on a phone. */
export const PhoneSend: Story = { ...phone, name: "Phone · send", args: { ...fixed, initialStep: "send" } };
