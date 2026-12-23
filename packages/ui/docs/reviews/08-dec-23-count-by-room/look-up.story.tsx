import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { LookUp } from "./look-up";

/**
 * Another way into a count, for the person holding one thing: type its name or the code on its
 * label, or take a picture of it, then answer one question (how many, or how full).
 *
 * An exploration for the Dec 23 review, not a screen of the app. The catalog and the matching
 * are real. The pictures are drawn stand-ins and the reading of them is staged: no camera and
 * no recognition service is connected.
 */
const meta: Meta<typeof LookUp> = {
    title: "Reviews/Dec 23 · Count by room/Checker · Look up",
    component: LookUp,
    parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj<typeof LookUp>;

const phone = { globals: { viewport: { value: "mobile", isRotated: false } } };

/** Where it starts: one big button for a picture, one field for typing, and what was updated today. */
export const PhoneStart: Story = { ...phone, name: "Phone · start", args: { updated: 3 } };
/** Typing a code. “PK01” is on two things, so both are offered, each with where it is kept. */
export const PhoneTyped: Story = { ...phone, name: "Phone · typed a code", args: { initialQuery: "PK01" } };
/** The camera step, drawn. The four sample pictures stand in for a real photo. */
export const PhoneCamera: Story = { ...phone, name: "Phone · take a picture", args: { initialStep: "camera", initialShot: "bottle" } };
/** One match: the item opens with a number to confirm or change. */
export const PhoneQuantity: Story = { ...phone, name: "Phone · enter a quantity", args: { initialStep: "entry", initialShot: "bottle" } };
/** A tub is checked by eye: five levels instead of a number. */
export const PhoneLevel: Story = { ...phone, name: "Phone · enter a level", args: { initialStep: "entry", initialShot: "tub" } };
/** The code in the picture is on more than one thing: the person picks, the app does not guess. */
export const PhoneWhichOne: Story = { ...phone, name: "Phone · which one is it", args: { initialStep: "pick", initialShot: "label" } };
/** Nothing readable in the picture: try again, or type the code. */
export const PhoneUnread: Story = { ...phone, name: "Phone · could not read it", args: { initialStep: "unread", initialShot: "blurry" } };
/** The receipt, and the way to the next one. */
export const PhoneSaved: Story = { ...phone, name: "Phone · saved", args: { initialStep: "saved", initialShot: "bottle", updated: 2 } };
/** The same look-up at a desk: search on the left, the item on the right. */
export const Desktop: Story = {
    name: "Desktop · search beside the item",
    args: { initialStep: "entry", initialItem: "sup-nugenesis-base-gel-2-pink-bottle", initialQuery: "base gel", updated: 2 },
};
