import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { FlagLow } from "../08-dec-23-count-by-room/flag-low";
import { sampleLogWithMoves } from "./boxes";

/**
 * The check from the earlier rounds with one more answer. Half, Low and Out say how much is
 * left. "Can't find it" says the thing should be there and is not: for the order it counts as
 * out, but for people it is a different ask (look for it before buying more), so it is named
 * differently on every list it reaches.
 *
 * An exploration for the round after the Dec 24 demo, not a screen of the app. Rooms, shelves and
 * items come from Meraki's spreadsheets; the people are sample people.
 */
const meta: Meta<typeof FlagLow> = {
    title: "Reviews/Dec 24 · After the demo/Check · can’t find it",
    component: FlagLow,
    parameters: { layout: "fullscreen" },
    globals: { viewport: { value: "mobile", isRotated: false } },
    args: { cantFind: true, persist: false, initialLog: sampleLogWithMoves() },
};
export default meta;
type Story = StoryObj<typeof FlagLow>;

/** A thing found by name: three levels, and under them the fourth answer. */
export const PhoneFind: Story = { name: "Phone · the fourth answer", args: { initialQuery: "acetone" } };
/** A room open, with the answer under every thing in it. */
export const PhoneRoom: Story = { name: "Phone · a room", args: { initialRoom: "Cleaning Closet" } };
/** The flagged list: what could not be found is its own group, at the top. */
export const PhoneFlagged: Story = { name: "Phone · flagged, with one not found", args: { initialTab: "flagged" } };
